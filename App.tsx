import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import UploadCard from './components/UploadCard';
import StyleSelector from './components/StyleSelector';
import SettingsSelector from './components/SettingsSelector';
import GenerateActions from './components/GenerateActions';
import PreviewSection from './components/PreviewSection';
import HistorySection from './components/HistorySection';
import { generateStencil, fileToBase64 } from './services/geminiService';
import { AppState, StencilResult, StencilStyle, StencilHistoryItem, BackgroundMode, StencilSize } from './types';
import { AlertTriangle, ArrowLeft } from 'lucide-react';

// Define the styles available in the app
const STENCIL_STYLES: StencilStyle[] = [
  {
    id: 'recommended',
    name: 'Recomendado',
    description: 'Máximo detalle',
    promptModifier: 'High-end professional tattoo stencil designed for thermal transfer machines. STRICTLY BLACK AND WHITE. The output must consist ONLY of clean, solid black lines on a pure white background. NO GRAYSCALE. \n\n1. TRACE EXACT SHADOW LINES: You MUST trace the EXACT boundary lines of every shadow area. Treat each shadow as a distinct shape and outline its perimeter with precision. All shadow shapes must be enclosed by lines. Do not fill the shadows; instead, draw the specific lines that define where the shadow begins and ends. This is a map for shading.\n2. TONE MAPPING CONTOURS: Draw lines that accurately map the transition zones between highlights, mid-tones, and deep shadows. Create a "topographic map" of the lighting on the subject using lines.\n3. PRECISE EXPRESSION LINES: Trace every wrinkle, fold, and expression line exactly as it appears. Do not approximate. Use varying line weights to indicate depth (thicker for deep crevices, thinner for surface details).\n4. ENHANCED EYEBROWS: Pay special attention to eyebrows. Do not render them as solid blocks. Trace the directional flow of individual hairs where visible, and outline the exact shape of the brow mass. Ensure they are well-defined and sharp.\n5. VOLUMETRIC FORM WRAPPING: All lines, especially shadow boundaries, must follow the curvature of the subject to accentuate volume and 3D form.\n6. OUTLINE BLURRED BACKGROUNDS: Even if the background or edges are blurred (bokeh), you MUST draw clean, distinct lines around the edges of these shapes. Do not fade the lines or leave edges open. Convert soft focus areas into clear, outlined forms.\n7. NO SIMPLIFICATION: Do not simplify the image. Capture the complexity of the lighting through precise line work.'
  },
  {
    id: 'darwin',
    name: 'Detalles',
    description: 'Clean, detailed lines',
    promptModifier: 'Style of Darwin Enriquez. High realism line art. Very clean, precise, consistent medium-weight lines. Detailed texture representation.'
  },
  {
    id: 'stiven',
    name: 'Linea fina',
    description: 'Clean, classic detail',
    promptModifier: 'Style of Stiven Hernandez. Neo-traditional. Smooth, flowing lines with varying weights. Artistic, illustrative, balanced detail.'
  },
  {
    id: 'andres',
    name: 'Simple',
    description: 'Minimalist fine-line',
    promptModifier: 'Style of Andres Makishi. Minimalist Fine-Line. Extremely thin, delicate lines. Geometric precision. Dotwork for shading if necessary.'
  },
  {
    id: 'adrian',
    name: 'Trazo Oscuro',
    description: 'Detailed & high-contrast',
    promptModifier: `Using a before-and-after transformation approach, convert a realistic portrait into a high-precision tattoo stencil.

BEFORE – Realistic Portrait Reference
Elegant female portrait with perfect symmetry and refined proportions
Smooth, luminous skin with dramatic studio lighting and soft shadow falloff
Almond-shaped eyes with sharp lashes and sculpted brows
Defined cheekbones, straight nose, and full, balanced lips
Sleek hair, center-parted and pulled tightly back, minimal loose strands
Small decorative hair ornament on one side
Delicate floral drop earrings with gemstone-like details
Upper torso included, wearing flowing, draped fabric over one shoulder
Calm, confident expression with a direct, timeless gaze
AFTER – Tattoo Stencil Output
Translate realism into clean black ink linework
Preserve facial identity, expression, and symmetry exactly
Replace lighting and shading with:
Facial contour lines
Anatomical flow lines
Controlled line-weight variation
Integrate artistic anatomical mapping lines across:
Forehead and temples
Eye sockets and under-eyes
Cheekbones and nasolabial area
Nose bridge and tip
Lips and philtrum
Jawline and chin
Neck muscles and collarbone
Keep anatomical lines aesthetic and illustrative, not medical
Simplify hair into smooth directional contour lines following the pulled-back style
Render earrings and hair ornament with delicate, minimal line detail
Convert fabric folds into elegant flowing lines that suggest movement
Use negative space intentionally for skin clarity and stencil readability
Style & Technical Rules
Black ink only
No color, no grayscale, no realism shading
Fine-line tattoo stencil style
Clean outlines, smooth curves, balanced line density
High contrast on white background
Centered, symmetrical composition
Tattoo-transfer ready
Overall Aesthetic
Luxury fashion portrait transformed into an anatomical fine-line tattoo stencil

Timeless, elegant, modern, and professional.
Optional Negative Prompt (Recommended)
photorealism, color, gray shading, soft gradients, painterly texture, sketchy lines, messy ink, cartoon style, low detail, distortion`
  },
  {
    id: 'stippling',
    name: 'Stippling',
    description: 'Dotwork shading texture',
    promptModifier: 'Stippling Tattoo Style. Shading and texture created entirely through dotwork (pointillism). Use precise dots of varying density to create gradients and depth. Clean main outlines, but all internal shading must be stippled. High contrast dot patterns.'
  },
  {
    id: 'freehand-outline',
    name: 'Freehand Outline',
    description: 'Hand-drawn contour look',
    promptModifier: 'Create a freehand drawing style outline. Focus on the main contours of the image with slight imperfections in line weight and placement around edges to mimic a hand-drawn look. Use a consistent, medium-thick line weight throughout. The output should be purely black lines on a white background, with no shading or gradients, emphasizing the primary shapes of the subject.'
  },
  {
    id: 'outline',
    name: 'Outline',
    description: 'Main contours only',
    promptModifier: 'Create a clean, sharp stencil outline. Focus on the main contours of the image, eliminating fine details and textures. Use a consistent, medium-thick line weight throughout. The output should be purely black lines on a white background, with no shading or gradients, emphasizing the primary shapes of the subject.'
  }
];

const LOCAL_STORAGE_KEY = 'easy_stencil_history';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  // Style Configuration State
  const [selectedStyleId, setSelectedStyleId] = useState<string>('recommended');
  const [strength, setStrength] = useState<number>(1.0);
  
  // Settings State
  const [lineColor, setLineColor] = useState<string>('#000000');
  const [backgroundMode, setBackgroundMode] = useState<BackgroundMode>('white');
  const [backgroundColor, setBackgroundColor] = useState<string>('#ffffff');
  const [size, setSize] = useState<StencilSize>('original');
  const [contrast, setContrast] = useState<number>(0);
  const [gradientColors, setGradientColors] = useState<[string, string]>(['#4f46e5', '#ec4899']); // Default: Indigo to Pink

  const [result, setResult] = useState<StencilResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // History State
  const [history, setHistory] = useState<StencilHistoryItem[]>([]);

  // Refs for auto-scroll navigation
  const styleSelectorRef = useRef<HTMLDivElement>(null);
  const generateActionsRef = useRef<HTMLDivElement>(null);
  const previewSectionRef = useRef<HTMLDivElement>(null);

  // Load history on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load history:", e);
    }
  }, []);

  // Save history helper
  const saveToHistory = (newItem: StencilHistoryItem) => {
    try {
      const updatedHistory = [newItem, ...history].slice(0, 20); // Limit to 20 items to save space
      setHistory(updatedHistory);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedHistory));
    } catch (e) {
      console.warn("LocalStorage quota exceeded or error:", e);
      // Still update state even if storage fails
      setHistory([newItem, ...history]); 
    }
  };

  const deleteHistoryItem = (id: string) => {
    const updated = history.filter(item => item.id !== id);
    setHistory(updated);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  };

  const handleFileSelect = async (file: File) => {
    try {
      const base64 = await fileToBase64(file);
      setPreviewUrl(`data:${file.type};base64,${base64}`);
      setSelectedFile(file);
      setAppState(AppState.CONFIGURING);
      setErrorMsg(null);
      
      // Auto-scroll to Style Selector after render
      setTimeout(() => {
        styleSelectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 150);
      
    } catch (e) {
      console.error("Error reading file", e);
      setErrorMsg("Failed to read file.");
    }
  };

  const handleStyleSelect = (id: string) => {
    setSelectedStyleId(id);
    // Auto-scroll to Generate Actions when style is picked
    setTimeout(() => {
        generateActionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const handleGenerate = async () => {
    if (!selectedFile) return;
    
    setAppState(AppState.PROCESSING);
    setErrorMsg(null);

    // Note: Scrolling to the specific image element is now handled by the PreviewSection component 
    // listening for the isProcessing prop change.

    try {
      // Find full style object
      const style = STENCIL_STYLES.find(s => s.id === selectedStyleId) || STENCIL_STYLES[0];

      // Call Gemini Service with style options
      const stencilImageSrc = await generateStencil(
        selectedFile, 
        style, 
        strength, 
        { 
          backgroundMode, 
          backgroundColor, 
          lineColor,
          size,
          contrast,
          gradientColors
        }
      );

      const newResult = {
        originalImage: previewUrl || '',
        stencilImage: stencilImageSrc,
      };

      setResult(newResult);
      setAppState(AppState.SUCCESS);

      // Save to history
      saveToHistory({
        ...newResult,
        id: crypto.randomUUID(),
        date: Date.now(),
        styleName: style.name
      });

    } catch (err) {
      console.error(err);
      setAppState(AppState.ERROR);
      setErrorMsg(err instanceof Error ? err.message : "An unexpected error occurred. Please try again.");
    }
  };

  const resetApp = () => {
    setAppState(AppState.IDLE);
    setResult(null);
    setErrorMsg(null);
    setSelectedFile(null);
    setPreviewUrl(null);
    // Keep settings, just reset file
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownload = () => {
    if (result) {
        const link = document.createElement('a');
        link.href = result.stencilImage;
        link.download = `easy-stencil-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
  };

  const currentStyleName = STENCIL_STYLES.find(s => s.id === selectedStyleId)?.name || 'Unknown';
  const isConfiguringOrSuccess = appState === AppState.CONFIGURING || appState === AppState.PROCESSING || appState === AppState.SUCCESS || appState === AppState.ERROR;

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-50 selection:bg-blue-500/30">
      <Header />

      <main className="flex-grow flex flex-col items-center justify-start p-4 md:p-8 relative">
        
        {/* Background Gradients */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[120px]" />
          <div className="absolute top-[40%] -right-[10%] w-[40%] h-[60%] bg-purple-500/5 rounded-full blur-[120px]" />
        </div>

        <div className="w-full relative z-10 flex flex-col items-center">
          
          {/* STATE: IDLE (Upload) */}
          {appState === AppState.IDLE && (
            <div className="flex flex-col items-center gap-8 animate-in fade-in zoom-in-95 duration-500 w-full mb-12">
               <div className="text-center space-y-2 mb-4 mt-8">
                  <h2 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-400">
                    Tattoo Stencils in Seconds
                  </h2>
                  <p className="text-zinc-400 max-w-lg mx-auto text-lg">
                    AI-powered conversion from photo to clean line art.
                  </p>
               </div>
              <UploadCard onFileSelect={handleFileSelect} />
            </div>
          )}

          {/* STATE: SPLIT VIEW (Configuring / Processing / Success) */}
          {isConfiguringOrSuccess && previewUrl && (
             <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-start animate-in fade-in slide-in-from-bottom-8 duration-500 mb-12">
                
                {/* Settings Column (Left on Desktop, Bottom on Mobile) */}
                <div className="w-full order-2 lg:order-1">
                   <div className="hidden lg:flex justify-start mb-4">
                      <button 
                        onClick={resetApp} 
                        className="text-zinc-500 hover:text-white text-sm flex items-center gap-1 transition-colors"
                      >
                         <ArrowLeft className="w-4 h-4" /> Upload New
                      </button>
                   </div>

                   {/* Error Banner */}
                   {appState === AppState.ERROR && (
                      <div className="bg-red-900/20 border border-red-900/50 p-4 rounded-xl mb-6 flex items-start gap-3 text-red-200 animate-in fade-in slide-in-from-top-2">
                          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                          <div>
                             <p className="font-semibold">Generation Failed</p>
                             <p className="text-sm opacity-80">{errorMsg}</p>
                          </div>
                      </div>
                   )}

                   <div ref={styleSelectorRef}>
                      <StyleSelector 
                          styles={STENCIL_STYLES}
                          selectedStyleId={selectedStyleId}
                          onSelectStyle={handleStyleSelect}
                          strength={strength}
                          onStrengthChange={setStrength}
                          disabled={appState === AppState.PROCESSING}
                      />
                   </div>
                   
                   <SettingsSelector 
                      lineColor={lineColor}
                      onLineColorChange={setLineColor}
                      backgroundMode={backgroundMode}
                      onBackgroundModeChange={setBackgroundMode}
                      backgroundColor={backgroundColor}
                      onBackgroundColorChange={setBackgroundColor}
                      size={size}
                      onSizeChange={setSize}
                      contrast={contrast}
                      onContrastChange={setContrast}
                      gradientColors={gradientColors}
                      onGradientColorsChange={setGradientColors}
                      disabled={appState === AppState.PROCESSING}
                   />

                   <div ref={generateActionsRef}>
                      <GenerateActions 
                          onGenerate={handleGenerate}
                          onReset={resetApp}
                          isProcessing={appState === AppState.PROCESSING} 
                      />
                   </div>
                </div>

                {/* Preview Column (Right on Desktop, Top on Mobile) */}
                <div className="flex flex-col gap-4 order-1 lg:order-2" ref={previewSectionRef}>
                   <button 
                     onClick={resetApp}
                     className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-sm font-medium self-start lg:hidden"
                   >
                     <ArrowLeft className="w-4 h-4" />
                     Back to Upload
                   </button>
                   
                   <div className="sticky top-24">
                       <PreviewSection 
                          originalImage={previewUrl}
                          stencilImage={result?.stencilImage || null}
                          isGenerated={appState === AppState.SUCCESS}
                          isProcessing={appState === AppState.PROCESSING}
                          styleName={currentStyleName}
                          onDownload={handleDownload}
                       />
                       
                       {/* Mobile "Reset" button helper */}
                       {appState !== AppState.PROCESSING && (
                         <div className="mt-4 text-center lg:hidden">
                            <button onClick={resetApp} className="text-zinc-500 text-sm underline">Start Over</button>
                         </div>
                       )}
                   </div>
                </div>

             </div>
          )}

          {/* HISTORY SECTION */}
          {history.length > 0 && (
             <HistorySection history={history} onDelete={deleteHistoryItem} />
          )}

        </div>
      </main>
      
      <footer className="w-full py-6 text-center text-zinc-600 text-sm relative z-10">
        <p>&copy; {new Date().getFullYear()} Easy Stencil. AI Generated results may vary.</p>
      </footer>
    </div>
  );
};

export default App;