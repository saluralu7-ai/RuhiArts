
export type AspectRatio = "1:1" | "4:3" | "3:4" | "16:9" | "9:16";

export interface StyleControls {
  artisticIntensity: number;
  realism: number;
  stylization: number;
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
  aspectRatio: AspectRatio;
  styleSettings?: StyleControls;
}

export interface GenerationState {
  isGenerating: boolean;
  error: string | null;
  currentMessage: string;
}

export const LOADING_MESSAGES = [
  "Aligning Neural Pathways...",
  "Distilling Creative Essence...",
  "Fractalizing Vector Space...",
  "Weaving Digital Ink...",
  "Synthesizing High-Fidelity Dream...",
  "Polishing Visual Paradoxes...",
  "Calibrating Artistic Intent...",
  "Synchronizing with Imagination..."
];
