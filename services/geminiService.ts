import { GoogleGenAI } from "@google/genai";
import { StencilStyle, BackgroundMode, StencilSize } from "../types";

const AI_MODEL = 'gemini-2.5-flash-image';

// Initialize the API client
// Note: process.env.API_KEY is assumed to be available as per instructions
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Converts a File object to a Base64 string.
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the Data-URL prefix (e.g., "data:image/jpeg;base64,") to get just the base64 data
      const base64Data = result.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Gets the dimensions of an image file.
 */
const getImageDimensions = (file: File): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
        resolve({ width: img.width, height: img.height });
        URL.revokeObjectURL(img.src);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
};

/**
 * Finds the closest supported aspect ratio for the given width and height.
 * Supported: "1:1", "3:4", "4:3", "9:16", "16:9"
 */
const getClosestAspectRatio = (width: number, height: number): string => {
    const ratio = width / height;
    const supported = [
        { id: "1:1", value: 1.0 },
        { id: "3:4", value: 3/4 }, // 0.75
        { id: "4:3", value: 4/3 }, // 1.33
        { id: "9:16", value: 9/16 }, // 0.5625
        { id: "16:9", value: 16/9 }, // 1.777
    ];

    // Find the one with minimum difference
    const closest = supported.reduce((prev, curr) => {
        return (Math.abs(curr.value - ratio) < Math.abs(prev.value - ratio) ? curr : prev);
    });

    return closest.id;
};

/**
 * Generates a tattoo stencil from an image file using Gemini with specific style options.
 */
export const generateStencil = async (
  file: File, 
  style: StencilStyle, 
  strength: number,
  options: { 
    backgroundMode: BackgroundMode; 
    backgroundColor: string; 
    lineColor: string; 
    size: StencilSize;
    contrast: number; 
    gradientColors: [string, string];
  }
): Promise<string> => {
  try {
    const base64Data = await fileToBase64(file);
    const mimeType = file.type;

    // Resolve color name
    let colorName = "Black";
    if (options.lineColor === "#ef4444") colorName = "Red";
    else if (options.lineColor === "#3b82f6") colorName = "Blue";
    else if (options.lineColor === "#22c55e") colorName = "Green";

    let backgroundInstruction = "The background must be solid white.";
    if (options.backgroundMode === 'transparent') {
      backgroundInstruction = "The output image must have a transparent background (alpha channel) containing only the stencil lines. If strict transparency is not possible, use a solid white background.";
    } else if (options.backgroundMode === 'gradient') {
      backgroundInstruction = `The background must be a smooth aesthetic color gradient transitioning from ${options.gradientColors[0]} (top) to ${options.gradientColors[1]} (bottom). The stencil lines should overlay this gradient cleanly.`;
    }

    // Determine contrast instruction
    let contrastInstruction = "Standard balanced line weight.";
    if (options.contrast > 10) {
      contrastInstruction = `Increase line contrast. Use bolder, thicker lines for main outlines. Ensure distinct separation between black and white areas. Heavy line weight.`;
    } else if (options.contrast < -10) {
      contrastInstruction = `Decrease line contrast. Use finer, thinner lines. More delicate details. lighter line weight.`;
    }

    // Determine aspect ratio
    let aspectRatioConfig = "1:1";
    let sizeInstruction = "";

    if (options.size === 'original') {
        const { width, height } = await getImageDimensions(file);
        aspectRatioConfig = getClosestAspectRatio(width, height);
        sizeInstruction = "Maintain the aspect ratio of the original image as closely as possible.";
    } else {
        // All requested fixed sizes (4x6, 6x8, 8x11, 11x14) are generally vertical/portrait.
        // We map them generally to 3:4 for portrait stencils.
        aspectRatioConfig = "3:4";
        sizeInstruction = `Target Size: ${options.size} inches. Optimize the composition and detail density for this print size.`;
    }

    const prompt = `
      Task: Create a professional tattoo stencil line art version of this image.
      
      Style Requirement: ${style.promptModifier}
      
      Complexity/Strength Setting: ${strength.toFixed(2)} (on a scale of 0-1). 
      - If strength is high (>0.8), preserve intricate textures using line shading (hatching/stippling).
      - If strength is low (<0.4), simplify the image into the most essential outlines only.
      
      Specific Settings:
      - Line Color: ${colorName} (${options.lineColor}).
      - Background: ${backgroundInstruction}
      - Size/Ratio: ${sizeInstruction}
      - Contrast/Line Weight: ${contrastInstruction}
      
      General Rules:
      1. Output MUST be strictly ${colorName} lines.
      2. High contrast.
      3. Clean, continuous lines suitable for a thermal copier.
      4. No fill colors other than the lines (unless a background gradient is requested).
    `;

    const response = await ai.models.generateContent({
      model: AI_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatioConfig
        }
      }
    });

    // Extract the image from the response
    const parts = response.candidates?.[0]?.content?.parts;
    
    if (!parts) {
      throw new Error("No content received from the model.");
    }

    // Look for inlineData (image)
    const imagePart = parts.find(p => p.inlineData);
    
    if (imagePart && imagePart.inlineData && imagePart.inlineData.data) {
       // Re-construct the data URL
       return `data:image/png;base64,${imagePart.inlineData.data}`;
    }

    // If no image part, maybe it returned text explaining a failure
    const textPart = parts.find(p => p.text);
    if (textPart && textPart.text) {
        console.warn("Model returned text instead of image:", textPart.text);
        throw new Error("The model could not generate a stencil for this image. It might be violating safety policies or unclear.");
    }

    throw new Error("Failed to generate stencil image.");

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};