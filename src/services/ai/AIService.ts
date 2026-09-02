// SwasthyaVani — AI Service Interface + Mock Implementation
// The real AI service will use Qwen3-1.7B via llama.cpp.
// The mock service provides realistic responses for hackathon demo.

import { PatientState, Symptom } from '../../brain/patientState';
import { normalizeSymptomFromText } from '../../brain/questionEngine';

// ============================================================
// AI Brain Response types
// ============================================================
export type BrainAction =
  | 'ASK_FOLLOWUP'
  | 'UPDATE_STATE'
  | 'READY_FOR_TRIAGE'
  | 'CLARIFY';

export interface ExtractedSymptom {
  name: string;
  duration?: string;
  severity?: 'mild' | 'moderate' | 'severe';
}

export interface BrainResponse {
  action: BrainAction;
  extractedSymptoms: ExtractedSymptom[];
  missingInformation: string[];
  nextQuestionId: string | null;
  confidence: number;
  englishInterpretation: string;
  chiefComplaint?: string;
}

// ============================================================
// AI Service Interface
// ============================================================
export interface AIService {
  name: string;
  isMock: boolean;
  analyzeInput(
    transcript: string,
    state: PatientState
  ): Promise<BrainResponse>;
  isAvailable(): Promise<boolean>;
}

// ============================================================
// MOCK AI SERVICE — Realistic demo behavior
// Simulates Qwen3-1.7B extraction without the actual model.
// Demo mode uses predefined scenario responses.
// ============================================================
export class MockAIService implements AIService {
  name = 'MockAIService (Demo Mode)';
  isMock = true;

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async analyzeInput(
    transcript: string,
    state: PatientState
  ): Promise<BrainResponse> {
    // Simulate processing time
    await delay(1200 + Math.random() * 800);

    const lower = transcript.toLowerCase();

    // Extract symptoms from transcript using keyword normalization
    const detectedSymptomNames = normalizeSymptomFromText(transcript);
    const extractedSymptoms: ExtractedSymptom[] = detectedSymptomNames.map(
      (name) => ({
        name,
        duration: extractDurationFromText(lower),
        severity: extractSeverityFromText(lower),
      })
    );

    // Already-known symptoms
    const knownSymptomNames = state.symptoms.map((s) => s.name);
    const allSymptomNames = [
      ...new Set([...knownSymptomNames, ...detectedSymptomNames]),
    ];

    // Determine red flags from extracted symptoms
    const RED_FLAG_SYMPTOMS = [
      'breathing_difficulty',
      'unconsciousness',
      'seizure',
      'stroke_symptoms',
      'severe_bleeding',
      'severe_allergic',
      'pregnancy_danger',
    ];

    const hasRedFlag = extractedSymptoms.some((s) =>
      RED_FLAG_SYMPTOMS.includes(s.name)
    );

    // Generate English interpretation
    const englishInterpretation = generateEnglishInterpretation(
      transcript,
      extractedSymptoms,
      state
    );

    // If red flag detected → immediate triage
    if (hasRedFlag) {
      return {
        action: 'READY_FOR_TRIAGE',
        extractedSymptoms,
        missingInformation: [],
        nextQuestionId: null,
        confidence: 0.92,
        englishInterpretation,
      };
    }

    // Determine the next question to ask
    const nextQuestionId = selectNextQuestion(
      allSymptomNames,
      state.questionsAsked,
      state.answers,
      transcript
    );

    if (nextQuestionId === null) {
      return {
        action: 'READY_FOR_TRIAGE',
        extractedSymptoms,
        missingInformation: [],
        nextQuestionId: null,
        confidence: 0.85,
        englishInterpretation,
      };
    }

    return {
      action: 'ASK_FOLLOWUP',
      extractedSymptoms,
      missingInformation: [nextQuestionId],
      nextQuestionId,
      confidence: 0.88,
      englishInterpretation,
    };
  }
}

// ============================================================
// Local LLM Service Stub (Qwen3-1.7B via llama.cpp)
// Implement when native integration is ready
// ============================================================
export class LocalLLMService implements AIService {
  name = 'LocalLLMService (Qwen3-1.7B)';
  isMock = false;

  async isAvailable(): Promise<boolean> {
    // TODO: Check if llama.cpp model is loaded
    return false;
  }

  async analyzeInput(
    _transcript: string,
    _state: PatientState
  ): Promise<BrainResponse> {
    throw new Error('LocalLLMService not yet implemented. Use MockAIService.');
  }
}

// ============================================================
// Helper functions
// ============================================================
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractDurationFromText(
  text: string
): string | undefined {
  if (text.includes('நேற்று') || text.includes('yesterday') || text.includes('kal se')) return '1 day';
  if (text.includes('2 day') || text.includes('two day') || text.includes('2 நாள்')) return '2 days';
  if (text.includes('3 day') || text.includes('மூன்று நாள்')) return '3 days';
  if (text.includes('week') || text.includes('வாரம்')) return '1 week';
  if (text.includes('hour') || text.includes('மணி')) return 'a few hours';
  if (text.includes('morning') || text.includes('காலை')) return 'since morning';
  return undefined;
}

function extractSeverityFromText(
  text: string
): 'mild' | 'moderate' | 'severe' | undefined {
  if (
    text.includes('கடுமையா') ||
    text.includes('severe') ||
    text.includes('very bad') ||
    text.includes('unbearable') ||
    text.includes('மிகவும்')
  )
    return 'severe';
  if (
    text.includes('கொஞ்சம்') ||
    text.includes('mild') ||
    text.includes('slight') ||
    text.includes('லேசா')
  )
    return 'mild';
  return 'moderate';
}

function selectNextQuestion(
  symptomNames: string[],
  asked: string[],
  answers: PatientState['answers'],
  transcript: string
): string | null {
  const lower = transcript.toLowerCase();

  // Priority order for questions based on symptoms detected
  const questionPriority: string[] = [
    // Critical — always ask these if symptoms suggest them
    ...(symptomNames.includes('breathing_difficulty') &&
    !asked.includes('breathing_difficulty')
      ? ['breathing_difficulty']
      : []),
    ...(symptomNames.includes('chest_pain') && !asked.includes('chest_pain')
      ? ['chest_pain']
      : []),
    ...(lower.includes('மயக்க') ||
    lower.includes('faint') ||
    lower.includes('unconsci')
      ? asked.includes('unconsciousness')
        ? []
        : ['unconsciousness']
      : []),
    // Fever follow-ups
    ...(symptomNames.includes('fever') && !asked.includes('fever_duration')
      ? ['fever_duration']
      : []),
    ...(symptomNames.includes('fever') &&
    asked.includes('fever_duration') &&
    !asked.includes('fever_temperature')
      ? ['fever_temperature']
      : []),
    // Vomiting follow-up
    ...(symptomNames.includes('vomiting') &&
    !asked.includes('severe_vomiting')
      ? ['severe_vomiting']
      : []),
    // Pain severity
    ...(symptomNames.some((s) => s.includes('pain')) &&
    !asked.includes('pain_severity')
      ? ['pain_severity']
      : []),
    // Dizziness
    ...(symptomNames.includes('dizziness') &&
    !asked.includes('dizziness_fainting')
      ? ['dizziness_fainting']
      : []),
    // General duration if not known
    ...(!asked.includes('symptom_duration') && !asked.includes('fever_duration')
      ? ['symptom_duration']
      : []),
  ];

  // Return first unasked question from priority list
  for (const qId of questionPriority) {
    if (!asked.includes(qId)) {
      return qId;
    }
  }

  // If we've asked 3+ questions or have enough info → triage
  if (asked.length >= 3) {
    return null;
  }

  // Ask about breathing as fallback safety check
  if (!asked.includes('breathing_difficulty')) {
    return 'breathing_difficulty';
  }

  if (!asked.includes('symptom_duration')) {
    return 'symptom_duration';
  }

  return null;
}

function generateEnglishInterpretation(
  transcript: string,
  symptoms: ExtractedSymptom[],
  state: PatientState
): string {
  const symptomList =
    symptoms.length > 0
      ? symptoms.map((s) => {
          let desc = s.name.replace(/_/g, ' ');
          if (s.duration) desc += ` for ${s.duration}`;
          if (s.severity) desc += ` (${s.severity})`;
          return desc;
        }).join(', ')
      : 'symptoms as described';

  return `Patient reports ${symptomList}. Original statement interpreted from ${state.language === 'ta' ? 'Tamil' : state.language === 'hi' ? 'Hindi' : 'English'}.`;
}
