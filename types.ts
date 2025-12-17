export enum AppState {
  IDLE = 'IDLE',
  CONFIGURING = 'CONFIGURING',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface StencilStyle {
  id: string;
  name: string;
  description: string;
  promptModifier: string;
}

export type BackgroundMode = 'white' | 'transparent' | 'gradient';

export type StencilSize = 'original' | '4x6' | '6x8' | '8x11' | '11x14';

export interface StencilOptions {
  style: string; // style id
  strength: number;
  backgroundMode: BackgroundMode;
  backgroundColor: string;
  lineColor: string;
  size: StencilSize;
  contrast: number;
  gradientColors?: [string, string];
}

export interface StencilResult {
  originalImage: string; // Base64 or URL
  stencilImage: string; // Base64 or URL
}

export interface StencilHistoryItem extends StencilResult {
  id: string;
  date: number; // Timestamp
  styleName: string;
}

export interface ProcessingError {
  message: string;
}