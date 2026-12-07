export enum AppState {
  IDLE = 'IDLE',
  GENERATING_CAPTION = 'GENERATING_CAPTION',
  GENERATING_IMAGE = 'GENERATING_IMAGE',
  PROCESSING_WATERMARK = 'PROCESSING_WATERMARK',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface BirthdayForm {
  name: string;
  age?: string;
  relation: string;
  vibe: string;
  imageFile: File | null;
  additionalInfo?: string;
}

export interface GenerationResult {
  caption: string;
  imageUrl: string; // The final watermarked image
  originalGeneratedImage: string; // Base64 from Gemini
  isAiEdited?: boolean;
}

export enum VibeType {
  ROAST = 'Roast',
  WHOLESOME = 'Wholesome',
  CHAOTIC = 'Chaotic',
  POETIC = 'Bad Poetry'
}