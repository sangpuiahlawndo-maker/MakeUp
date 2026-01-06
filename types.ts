export interface SkinProfile {
  type: 'Oily' | 'Dry' | 'Combination' | 'Normal';
  concerns: string[];
  undertone: 'Cool' | 'Warm' | 'Neutral' | 'Olive';
  hydrationLevel: number; // 0-100
  sensitivityLevel: number; // 0-100
}

export interface FacialArchitecture {
  faceShape: string;
  eyeShape: string;
  contourPlacement: string;
  highPoints: string[];
  browSuggestion: string;
}

export interface ColorCorrection {
  concern: string;
  correctionColor: string;
  productName: string;
  hexColor: string;
  reason: string;
  usageTip: string;
}

export interface FoundationShade {
  name: string;
  hexColor: string;
  reason: string;
}

export interface ProductRecommendation {
  category: string;
  productName: string;
  reason: string;
  keyBenefits: string;
  usageTip: string;
  activeIngredients: string[];
  hexColor?: string; // For foundations/concealers
}

export interface Prognosis {
  timeline: '1 Week' | '1 Month';
  expectedResult: string;
  importance: string; // Why consistency matters
}

export interface BeautyRoutine {
  skincare: ProductRecommendation[];
  makeup: ProductRecommendation[];
  techniqueTips: string[];
}

export interface BeautyAnalysisResult {
  skinProfile: SkinProfile;
  architecture: FacialArchitecture;
  colorCorrection: ColorCorrection[];
  foundationShades: FoundationShade[];
  routine: BeautyRoutine;
  prognosis: Prognosis[]; // New field for long-term results
  longevityHack: string;
  summary: string;
}

export enum AppState {
  IDLE,
  ANALYZING,
  RESULTS,
  ERROR
}