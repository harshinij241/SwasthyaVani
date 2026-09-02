// SwasthyaVani — Doctor Summary Generator
// Creates a professional clinical intake summary from PatientState
// The doctor should NOT need to read the full conversation

import { PatientState } from '../brain/patientState';
import { TriageResult } from '../triage/triageEngine';
import { getQuestionById } from '../brain/questionEngine';

export interface DoctorSummary {
  consultationId: string;
  generatedAt: string;
  // Patient Info
  patientLanguage: string;
  age: number | null;
  gender?: string;
  // Complaint
  chiefComplaint: string;
  originalStatement: string;
  englishInterpretation: string;
  // Clinical
  symptoms: Array<{
    name: string;
    duration?: string;
    severity?: string;
  }>;
  redFlags: string[];
  duration: string;
  severity: string;
  // Triage
  triageLevel: string;
  triageTitle: string;
  triageRecommendation: string;
  triageReasons: string[];
  triggeredRules: string[];
  // Conversation
  questionsAndAnswers: Array<{
    question: string;
    answer: string;
  }>;
  // Formatted text for display
  formattedText: string;
}

const LANGUAGE_NAMES: Record<string, string> = {
  ta: 'Tamil',
  hi: 'Hindi',
  en: 'English',
};

export function generateDoctorSummary(
  state: PatientState,
  triageResult: TriageResult
): DoctorSummary {
  const now = new Date();
  const formattedDate = now.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // Build Q&A pairs from the conversation
  const questionsAndAnswers = state.answers.map((ans) => {
    const q = getQuestionById(ans.questionId);
    return {
      question: q?.questions.en ?? ans.questionId.replace(/_/g, ' '),
      answer: ans.answer,
    };
  });

  // Determine overall duration from answers or symptoms
  const durationAnswer = state.answers.find(
    (a) =>
      a.questionId === 'fever_duration' ||
      a.questionId === 'symptom_duration'
  );
  const duration = durationAnswer?.answer ?? 
    state.symptoms[0]?.duration ?? 
    'Not specified';

  // Determine overall severity
  const severityAnswer = state.answers.find(
    (a) => a.questionId === 'pain_severity'
  );
  const severity = severityAnswer?.answer ??
    (state.symptoms.some((s) => s.severity === 'severe')
      ? 'Severe'
      : state.symptoms.some((s) => s.severity === 'moderate')
      ? 'Moderate'
      : 'Mild');

  // Format symptom names
  const formattedSymptoms = state.symptoms.map((s) => ({
    name: s.name.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    duration: s.duration,
    severity: s.severity,
  }));

  // Format red flags
  const formattedRedFlags = state.redFlags.map((r) =>
    r.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  );

  // Build the formatted clinical text
  const formattedText = buildClinicalText(
    state,
    triageResult,
    formattedSymptoms,
    formattedRedFlags,
    questionsAndAnswers,
    duration,
    severity,
    formattedDate
  );

  return {
    consultationId: state.consultationId,
    generatedAt: now.toISOString(),
    patientLanguage: LANGUAGE_NAMES[state.language] ?? state.language,
    age: state.age,
    gender: state.gender,
    chiefComplaint: state.chiefComplaint,
    originalStatement: state.originalStatement,
    englishInterpretation: state.englishSummary,
    symptoms: formattedSymptoms,
    redFlags: formattedRedFlags,
    duration,
    severity,
    triageLevel: triageResult.level,
    triageTitle: triageResult.title,
    triageRecommendation: triageResult.recommendation,
    triageReasons: triageResult.reasons,
    triggeredRules: triageResult.triggeredRules,
    questionsAndAnswers,
    formattedText,
  };
}

function buildClinicalText(
  state: PatientState,
  triage: TriageResult,
  symptoms: Array<{ name: string; duration?: string; severity?: string }>,
  redFlags: string[],
  qna: Array<{ question: string; answer: string }>,
  duration: string,
  severity: string,
  formattedDate: string
): string {
  const lines: string[] = [
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    'SWASTHYAVANI — CLINICAL INTAKE SUMMARY',
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    `Date/Time: ${formattedDate}`,
    `Consultation ID: ${state.consultationId.substring(0, 8).toUpperCase()}`,
    '',
    '─── PATIENT INFORMATION ───',
    `Language: ${LANGUAGE_NAMES[state.language] ?? state.language}`,
    `Age: ${state.age ?? 'Not provided'}`,
    `Gender: ${state.gender ?? 'Not specified'}`,
    '',
    '─── CHIEF COMPLAINT ───',
    state.chiefComplaint || 'Not specified',
    '',
    '─── ORIGINAL PATIENT STATEMENT ───',
    `"${state.originalStatement || 'No direct statement recorded'}"`,
    '',
    '─── CLINICAL INTERPRETATION ───',
    state.englishSummary || 'Symptoms extracted from patient conversation.',
    '',
    '─── SYMPTOMS REPORTED ───',
    ...symptoms.map((s) => {
      let line = `• ${s.name}`;
      if (s.duration) line += ` — Duration: ${s.duration}`;
      if (s.severity) line += ` — Severity: ${s.severity}`;
      return line;
    }),
    symptoms.length === 0 ? '• None specifically identified' : '',
    '',
    `Duration: ${duration}`,
    `Severity: ${severity}`,
    '',
  ];

  if (redFlags.length > 0) {
    lines.push('─── ⚠️ RED FLAGS IDENTIFIED ───');
    redFlags.forEach((f) => lines.push(`• ${f}`));
    lines.push('');
  }

  if (qna.length > 0) {
    lines.push('─── SCREENING Q&A ───');
    qna.forEach((item, i) => {
      lines.push(`Q${i + 1}: ${item.question}`);
      lines.push(`A${i + 1}: ${item.answer}`);
    });
    lines.push('');
  }

  lines.push(
    '─── TRIAGE RESULT ───',
    `Level: ${triage.emoji} ${triage.level} — ${triage.title}`,
    '',
    'Triage Reasons:',
    ...triage.reasons.map((r) => `• ${r}`),
    '',
    `Recommendation: ${triage.recommendation}`,
    '',
    `Rules Triggered: ${triage.triggeredRules.join(', ') || 'None'}`,
    '',
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    'DISCLAIMER: SwasthyaVani provides preliminary triage',
    'assistance only. This summary does NOT constitute a',
    'medical diagnosis. Please use clinical judgment.',
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
  );

  return lines.join('\n');
}
