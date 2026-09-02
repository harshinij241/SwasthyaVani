// SwasthyaVani — Patient State Types
// This is the single source of truth for each consultation.
// The LLM extracts info; PatientState is what drives the app.

export type SupportedLanguage = 'ta' | 'hi' | 'en';

export type TriageLevel = 'RED' | 'ORANGE' | 'YELLOW' | 'GREEN' | null;

export type ConsultationStatus =
  | 'collecting'
  | 'awaiting_triage'
  | 'triaged'
  | 'completed';

export interface Symptom {
  name: string;
  duration?: string;
  severity?: 'mild' | 'moderate' | 'severe';
  confirmed?: boolean;
}

export interface ConversationMessage {
  id: string;
  role: 'patient' | 'assistant' | 'system';
  text: string;
  language: SupportedLanguage;
  timestamp: string;
  originalTranscript?: string; // raw speech-to-text output
}

export interface PatientState {
  consultationId: string;
  language: SupportedLanguage;
  age: number | null;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  chiefComplaint: string;
  symptoms: Symptom[];
  redFlags: string[];
  questionsAsked: string[]; // question IDs asked so far
  answers: Array<{ questionId: string; answer: string; raw: string }>;
  triageLevel: TriageLevel;
  triageReasons: string[];
  triggeredRules: string[];
  triageRecommendation: string;
  status: ConsultationStatus;
  createdAt: string;
  updatedAt: string;
  conversation: ConversationMessage[];
  // Raw original patient statement (first input)
  originalStatement: string;
  // English interpretation
  englishSummary: string;
}

export function createPatientState(
  consultationId: string,
  language: SupportedLanguage = 'ta',
  age: number | null = null,
  chiefComplaint: string = ''
): PatientState {
  const now = new Date().toISOString();
  return {
    consultationId,
    language,
    age,
    chiefComplaint,
    symptoms: [],
    redFlags: [],
    questionsAsked: [],
    answers: [],
    triageLevel: null,
    triageReasons: [],
    triggeredRules: [],
    triageRecommendation: '',
    status: 'collecting',
    createdAt: now,
    updatedAt: now,
    conversation: [],
    originalStatement: '',
    englishSummary: '',
  };
}

export function updatePatientState(
  state: PatientState,
  updates: Partial<PatientState>
): PatientState {
  return {
    ...state,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
}
