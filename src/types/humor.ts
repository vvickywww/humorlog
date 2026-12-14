export const HUMOR_TYPES = [
  'Pun',
  'Wordplay',
  'Sarcasm',
  'Irony',
  'Teasing',
  'Self-deprecating Humor',
  'Cultural Reference',
  'Other',
] as const;

export type HumorType = (typeof HUMOR_TYPES)[number];

export const COMPREHENSION_LEVELS = ['Yes', 'Partially', 'No'] as const;
export type ComprehensionLevel = (typeof COMPREHENSION_LEVELS)[number];

export const HINT_TYPES = [
  'None',
  'Vocabulary',
  'Context',
  'Tone',
  'Cultural Reference',
] as const;
export type HintType = (typeof HINT_TYPES)[number];

export type ConfidenceScale = 1 | 2 | 3 | 4 | 5;

export interface LearnerProfile {
  id: string;
  name: string;
  nativeLanguage: string;
  city: string;
  learningNote: string;
  createdAt: string;
}

export interface GameplayRecord {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  sessionLabel: string;
  humorType: HumorType;
  comprehension: ComprehensionLevel;
  initialInterpretation: string;
  hintsUsed: HintType[];
  confidence: ConfidenceScale;
  reflection?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EverydayDiaryEntry {
  id: string;
  userId: string;
  entryType: 'everyday';
  date: string; // YYYY-MM-DD
  locationOrContext: string;
  originalQuote: string;
  imageUrl?: string;
  humorType: HumorType;
  initialInterpretation: string;
  understood: ComprehensionLevel;
  whatMadeItFunny: string;
  howResponded: string;
  personalReflection: string;
  createdAt: string;
  updatedAt: string;
}

export interface GameplayReflectionDiaryEntry {
  id: string;
  userId: string;
  entryType: 'gameplay_reflection';
  date: string; // YYYY-MM-DD
  gameSession: string;
  funniestMoment: string;
  mostChallengingType: HumorType;
  somethingNewLearned: string;
  howResponded: string;
  tryDifferentlyNextTime: string;
  createdAt: string;
  updatedAt: string;
}

export type DiaryEntry = EverydayDiaryEntry | GameplayReflectionDiaryEntry;

export type ActiveTab = 'gameplay' | 'progress' | 'diary';

export const CONFIDENCE_LABELS: Record<ConfidenceScale, string> = {
  1: 'Still puzzling',
  2: 'Getting a clue',
  3: 'Mostly followed',
  4: 'Felt comfortable',
  5: 'Totally got it',
};
