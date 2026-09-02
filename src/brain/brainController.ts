// SwasthyaVani — Brain Controller
// Orchestrates the full AI Brain flow:
// Transcript → AI extraction → PatientState update → Next question selection

import { PatientState, Symptom, updatePatientState } from './patientState';
import { AIService, BrainResponse } from '../services/ai/AIService';
import { getQuestionById } from './questionEngine';

export interface BrainControllerResult {
  updatedState: PatientState;
  brainResponse: BrainResponse;
  nextQuestion: {
    id: string;
    text: string;
  } | null;
  readyForTriage: boolean;
}

export async function processBrainInput(
  transcript: string,
  state: PatientState,
  aiService: AIService,
  language: string
): Promise<BrainControllerResult> {
  // 1. Send to AI for extraction
  const brainResponse = await aiService.analyzeInput(transcript, state);

  // 2. Merge extracted symptoms into PatientState
  const existingSymptomNames = state.symptoms.map((s) => s.name);
  const newSymptoms: Symptom[] = brainResponse.extractedSymptoms
    .filter((es) => !existingSymptomNames.includes(es.name))
    .map((es) => ({
      name: es.name,
      duration: es.duration,
      severity: es.severity as Symptom['severity'],
      confirmed: true,
    }));

  // Update severities for existing symptoms if AI found better info
  const updatedSymptoms = state.symptoms.map((existing) => {
    const updated = brainResponse.extractedSymptoms.find(
      (es) => es.name === existing.name
    );
    if (updated) {
      return {
        ...existing,
        duration: updated.duration ?? existing.duration,
        severity: (updated.severity as Symptom['severity']) ?? existing.severity,
      };
    }
    return existing;
  });

  const allSymptoms = [...updatedSymptoms, ...newSymptoms];

  // 3. Identify red flags from extracted symptoms
  const RED_FLAG_SYMPTOMS = [
    'breathing_difficulty',
    'unconsciousness',
    'seizure',
    'stroke_symptoms',
    'severe_bleeding',
    'severe_allergic',
    'pregnancy_danger',
  ];
  const newRedFlags = brainResponse.extractedSymptoms
    .filter((es) => RED_FLAG_SYMPTOMS.includes(es.name))
    .map((es) => es.name);
  const allRedFlags = [...new Set([...state.redFlags, ...newRedFlags])];

  // 4. Update chief complaint if not set
  const chiefComplaint =
    state.chiefComplaint ||
    brainResponse.chiefComplaint ||
    (brainResponse.extractedSymptoms[0]?.name.replace(/_/g, ' ') ?? '');

  // 5. Update englishSummary
  const englishSummary =
    brainResponse.englishInterpretation || state.englishSummary;

  // 6. Build updated state
  let updatedState = updatePatientState(state, {
    symptoms: allSymptoms,
    redFlags: allRedFlags,
    chiefComplaint,
    englishSummary,
    originalStatement: state.originalStatement || transcript,
  });

  // 7. Determine if ready for triage
  const readyForTriage = brainResponse.action === 'READY_FOR_TRIAGE';

  if (readyForTriage) {
    updatedState = updatePatientState(updatedState, {
      status: 'awaiting_triage',
    });
    return {
      updatedState,
      brainResponse,
      nextQuestion: null,
      readyForTriage: true,
    };
  }

  // 8. Get next question
  const nextQuestionId = brainResponse.nextQuestionId;
  let nextQuestion: { id: string; text: string } | null = null;

  if (nextQuestionId) {
    const q = getQuestionById(nextQuestionId);
    if (q) {
      const lang = (language as 'ta' | 'hi' | 'en') in q.questions 
        ? (language as 'ta' | 'hi' | 'en') 
        : 'en';
      nextQuestion = {
        id: nextQuestionId,
        text: q.questions[lang],
      };
      updatedState = updatePatientState(updatedState, {
        questionsAsked: [...updatedState.questionsAsked, nextQuestionId],
      });
    }
  }

  return {
    updatedState,
    brainResponse,
    nextQuestion,
    readyForTriage: false,
  };
}

export function recordAnswer(
  state: PatientState,
  questionId: string,
  answer: string
): PatientState {
  const newAnswer = { questionId, answer, raw: answer };

  // If YES to a red-flag question, update state
  const question = getQuestionById(questionId);
  let newRedFlags = [...state.redFlags];
  let newSymptoms = [...state.symptoms];

  if (
    question?.yesIsRedFlag &&
    (answer.toLowerCase().includes('yes') ||
      answer.toLowerCase().includes('ஆம்') ||
      answer.toLowerCase().includes('हां') ||
      answer === '1')
  ) {
    if (!newRedFlags.includes(questionId)) {
      newRedFlags.push(questionId);
    }
    // Also add as symptom
    if (!newSymptoms.find((s) => s.name === questionId)) {
      newSymptoms.push({
        name: questionId,
        severity: 'moderate',
        confirmed: true,
      });
    }
  }

  return updatePatientState(state, {
    answers: [...state.answers, newAnswer],
    redFlags: newRedFlags,
    symptoms: newSymptoms,
  });
}
