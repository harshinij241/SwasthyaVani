// SwasthyaVani — Deterministic Triage Rules
// These rules are completely independent of the LLM.
// Each rule is explicitly coded, auditable, and traceable.

import { PatientState, Symptom } from '../brain/patientState';

export type TriageLevel = 'RED' | 'ORANGE' | 'YELLOW' | 'GREEN';

export interface TriageResult {
  level: TriageLevel;
  title: string;
  subtitle: string;
  recommendation: string;
  reasons: string[];
  triggeredRules: string[];
  color: string;
  emoji: string;
}

export interface TriageRule {
  id: string;
  level: TriageLevel;
  description: string;
  check: (state: PatientState) => boolean;
  reason: string;
}

// ============================================================
// RED RULES — Immediately life-threatening
// ============================================================
const RED_RULES: TriageRule[] = [
  {
    id: 'RESPIRATORY_DISTRESS',
    level: 'RED',
    description: 'Severe difficulty breathing',
    reason: 'Difficulty breathing reported — requires immediate medical attention',
    check: (state) =>
      hasSymptom(state, 'breathing_difficulty') &&
      (getSymptomSeverity(state, 'breathing_difficulty') === 'severe' ||
        hasRedFlag(state, 'breathing_difficulty') ||
        hasAnswerYes(state, 'breathing_difficulty')),
  },
  {
    id: 'UNCONSCIOUSNESS',
    level: 'RED',
    description: 'Loss of consciousness',
    reason: 'Loss of consciousness or unresponsiveness reported',
    check: (state) =>
      hasSymptom(state, 'unconsciousness') ||
      hasRedFlag(state, 'unconsciousness') ||
      hasAnswerYes(state, 'unconsciousness'),
  },
  {
    id: 'SEIZURE',
    level: 'RED',
    description: 'Seizure or convulsion',
    reason: 'Seizure or convulsion reported — requires emergency care',
    check: (state) =>
      hasSymptom(state, 'seizure') ||
      hasRedFlag(state, 'seizure') ||
      hasAnswerYes(state, 'seizure'),
  },
  {
    id: 'STROKE_SIGNS',
    level: 'RED',
    description: 'Stroke-like symptoms',
    reason: 'Sudden facial drooping, arm weakness, or speech difficulty — possible stroke',
    check: (state) =>
      hasSymptom(state, 'stroke_symptoms') ||
      hasRedFlag(state, 'stroke_symptoms') ||
      hasAnswerYes(state, 'stroke_symptoms'),
  },
  {
    id: 'SEVERE_BLEEDING',
    level: 'RED',
    description: 'Uncontrolled severe bleeding',
    reason: 'Severe uncontrolled bleeding reported',
    check: (state) =>
      hasSymptom(state, 'severe_bleeding') ||
      hasRedFlag(state, 'severe_bleeding') ||
      hasAnswerYes(state, 'severe_bleeding'),
  },
  {
    id: 'ANAPHYLAXIS',
    level: 'RED',
    description: 'Severe allergic reaction with breathing difficulty',
    reason: 'Severe allergic reaction with airway involvement — anaphylaxis risk',
    check: (state) =>
      hasAnswerYes(state, 'severe_allergic') ||
      (hasSymptom(state, 'severe_allergic') &&
        hasSymptom(state, 'breathing_difficulty')),
  },
  {
    id: 'PREGNANCY_EMERGENCY',
    level: 'RED',
    description: 'Pregnancy danger signs',
    reason: 'Danger signs in pregnancy reported — requires immediate obstetric care',
    check: (state) =>
      hasAnswerYes(state, 'pregnancy_danger') ||
      hasRedFlag(state, 'pregnancy_danger'),
  },
  {
    id: 'CHEST_PAIN_SEVERE',
    level: 'RED',
    description: 'Severe chest pain',
    reason: 'Severe chest pain — possible cardiac event',
    check: (state) =>
      hasSymptom(state, 'chest_pain') &&
      (getSymptomSeverity(state, 'chest_pain') === 'severe' ||
        hasAnswerYes(state, 'chest_pain')),
  },
];

// ============================================================
// ORANGE RULES — Urgent, needs same-day care
// ============================================================
const ORANGE_RULES: TriageRule[] = [
  {
    id: 'CHEST_PAIN_MODERATE',
    level: 'ORANGE',
    description: 'Chest pain present',
    reason: 'Chest pain or tightness reported — needs urgent evaluation',
    check: (state) =>
      hasSymptom(state, 'chest_pain') || hasAnswerYes(state, 'chest_pain'),
  },
  {
    id: 'BREATHING_MODERATE',
    level: 'ORANGE',
    description: 'Breathing difficulty without severe signs',
    reason: 'Breathing difficulty reported — needs urgent assessment',
    check: (state) =>
      hasSymptom(state, 'breathing_difficulty') ||
      hasAnswerYes(state, 'breathing_difficulty'),
  },
  {
    id: 'HIGH_FEVER',
    level: 'ORANGE',
    description: 'Very high fever (>103°F)',
    reason: 'High fever reported — risk of febrile seizures and severe infection',
    check: (state) => hasAnswerYes(state, 'fever_temperature'),
  },
  {
    id: 'SEVERE_DEHYDRATION',
    level: 'ORANGE',
    description: 'Severe dehydration signs',
    reason: 'Severe dehydration signs — risk of shock',
    check: (state) => hasAnswerYes(state, 'severe_dehydration'),
  },
  {
    id: 'SEVERE_VOMITING',
    level: 'ORANGE',
    description: 'Persistent vomiting unable to hold fluids',
    reason: 'Cannot maintain hydration — risk of dehydration',
    check: (state) => hasAnswerYes(state, 'severe_vomiting'),
  },
  {
    id: 'DIZZINESS_WITH_FEVER',
    level: 'ORANGE',
    description: 'Dizziness or fainting with fever',
    reason: 'Dizziness with fever may indicate serious infection',
    check: (state) =>
      (hasSymptom(state, 'dizziness') || hasAnswerYes(state, 'dizziness_fainting')) &&
      hasSymptom(state, 'fever'),
  },
  {
    id: 'PROLONGED_FEVER',
    level: 'ORANGE',
    description: 'Fever lasting more than 3 days',
    reason: 'Prolonged fever requires medical evaluation to rule out serious infection',
    check: (state) => {
      const feverDuration = getAnswerFor(state, 'fever_duration');
      if (!feverDuration) return false;
      const days = extractDays(feverDuration);
      return days >= 3;
    },
  },
];

// ============================================================
// YELLOW RULES — Moderate, needs clinical evaluation soon
// ============================================================
const YELLOW_RULES: TriageRule[] = [
  {
    id: 'FEVER_PRESENT',
    level: 'YELLOW',
    description: 'Fever present',
    reason: 'Fever detected — clinical evaluation recommended',
    check: (state) => hasSymptom(state, 'fever'),
  },
  {
    id: 'VOMITING_PRESENT',
    level: 'YELLOW',
    description: 'Vomiting or nausea',
    reason: 'Vomiting or nausea reported — monitor hydration',
    check: (state) =>
      hasSymptom(state, 'vomiting') || hasAnswerYes(state, 'vomiting'),
  },
  {
    id: 'DIARRHEA_PRESENT',
    level: 'YELLOW',
    description: 'Diarrhea present',
    reason: 'Diarrhea reported — monitor for dehydration',
    check: (state) =>
      hasSymptom(state, 'diarrhea') || hasAnswerYes(state, 'diarrhea'),
  },
  {
    id: 'MODERATE_PAIN',
    level: 'YELLOW',
    description: 'Moderate pain level (5–7/10)',
    reason: 'Moderate pain reported — clinical assessment recommended',
    check: (state) => {
      const painAnswer = getAnswerFor(state, 'pain_severity');
      if (!painAnswer) return false;
      const level = extractNumber(painAnswer);
      return level >= 5 && level <= 7;
    },
  },
  {
    id: 'FATIGUE_WITH_SYMPTOMS',
    level: 'YELLOW',
    description: 'Fatigue with other symptoms',
    reason: 'Fatigue with other symptoms — warrants evaluation',
    check: (state) =>
      hasSymptom(state, 'fatigue') && state.symptoms.length > 1,
  },
  {
    id: 'HEADACHE_PRESENT',
    level: 'YELLOW',
    description: 'Headache present',
    reason: 'Headache reported — clinical evaluation recommended',
    check: (state) =>
      hasSymptom(state, 'headache') || hasAnswerYes(state, 'headache'),
  },
  {
    id: 'INJURY_PRESENT',
    level: 'YELLOW',
    description: 'Injury reported',
    reason: 'Physical injury reported — needs clinical assessment',
    check: (state) => hasAnswerYes(state, 'injury'),
  },
];

// ============================================================
// GREEN RULES — Mild, routine care
// ============================================================
const GREEN_RULES: TriageRule[] = [
  {
    id: 'MILD_COLD',
    level: 'GREEN',
    description: 'Mild cold or cough without danger signs',
    reason: 'Mild respiratory symptoms without danger signs — self-care and monitor',
    check: (state) =>
      hasSymptom(state, 'cough') &&
      !hasSymptom(state, 'fever') &&
      !hasSymptom(state, 'breathing_difficulty') &&
      state.redFlags.length === 0,
  },
  {
    id: 'MILD_SYMPTOMS',
    level: 'GREEN',
    description: 'Mild symptoms without red flags',
    reason: 'Mild symptoms without concerning signs — routine follow-up recommended',
    check: (state) =>
      state.symptoms.length > 0 &&
      state.redFlags.length === 0 &&
      !hasAnyOrangeOrRedIndicator(state),
  },
];

// ============================================================
// Helper functions
// ============================================================
function hasSymptom(state: PatientState, name: string): boolean {
  return state.symptoms.some(
    (s) => s.name.toLowerCase() === name.toLowerCase()
  );
}

function hasRedFlag(state: PatientState, name: string): boolean {
  return state.redFlags.some((f) => f.toLowerCase() === name.toLowerCase());
}

function hasAnswerYes(state: PatientState, questionId: string): boolean {
  const answer = state.answers.find((a) => a.questionId === questionId);
  if (!answer) return false;
  const raw = answer.answer.toLowerCase();
  return (
    raw.includes('yes') ||
    raw.includes('ஆம்') ||
    raw.includes('ஆமா') ||
    raw.includes('हां') ||
    raw === '1' ||
    raw === 'true'
  );
}

function getAnswerFor(state: PatientState, questionId: string): string | null {
  const answer = state.answers.find((a) => a.questionId === questionId);
  return answer ? answer.answer : null;
}

function getSymptomSeverity(
  state: PatientState,
  name: string
): string | undefined {
  const symptom = state.symptoms.find(
    (s) => s.name.toLowerCase() === name.toLowerCase()
  );
  return symptom?.severity;
}

function extractDays(text: string): number {
  const match = text.match(/(\d+)\s*(day|din|நாள்)/i);
  if (match) return parseInt(match[1], 10);
  if (text.includes('week') || text.includes('வாரம்')) {
    const wMatch = text.match(/(\d+)/);
    return wMatch ? parseInt(wMatch[1], 10) * 7 : 7;
  }
  return 0;
}

function extractNumber(text: string): number {
  const match = text.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

function hasAnyOrangeOrRedIndicator(state: PatientState): boolean {
  return ORANGE_RULES.some((r) => r.check(state));
}

// ============================================================
// TRIAGE ENGINE — Main entry point
// Completely deterministic. No LLM involvement.
// ============================================================
export function runTriageEngine(state: PatientState): TriageResult {
  const triggeredRules: string[] = [];
  const reasons: string[] = [];

  // Check RED rules first (highest priority)
  for (const rule of RED_RULES) {
    if (rule.check(state)) {
      triggeredRules.push(rule.id);
      reasons.push(rule.reason);
    }
  }

  if (triggeredRules.length > 0) {
    return {
      level: 'RED',
      title: 'Emergency',
      subtitle: 'Seek immediate medical attention',
      recommendation:
        'Please go to the nearest hospital emergency department IMMEDIATELY or call emergency services. Do not wait.',
      reasons,
      triggeredRules,
      color: '#DC2626',
      emoji: '🔴',
    };
  }

  // Check ORANGE rules
  const orangeTriggered: string[] = [];
  const orangeReasons: string[] = [];
  for (const rule of ORANGE_RULES) {
    if (rule.check(state)) {
      orangeTriggered.push(rule.id);
      orangeReasons.push(rule.reason);
    }
  }

  if (orangeTriggered.length > 0) {
    return {
      level: 'ORANGE',
      title: 'Urgent',
      subtitle: 'See a doctor today',
      recommendation:
        'Please visit a clinic or doctor today. Your symptoms need prompt medical evaluation. If symptoms worsen, go to the emergency department.',
      reasons: orangeReasons,
      triggeredRules: orangeTriggered,
      color: '#EA580C',
      emoji: '🟠',
    };
  }

  // Check YELLOW rules
  const yellowTriggered: string[] = [];
  const yellowReasons: string[] = [];
  for (const rule of YELLOW_RULES) {
    if (rule.check(state)) {
      yellowTriggered.push(rule.id);
      yellowReasons.push(rule.reason);
    }
  }

  if (yellowTriggered.length > 0) {
    return {
      level: 'YELLOW',
      title: 'Moderate',
      subtitle: 'Schedule a doctor visit',
      recommendation:
        'Please visit a doctor within the next 1–2 days. Monitor your symptoms and seek urgent care if they worsen.',
      reasons: yellowReasons,
      triggeredRules: yellowTriggered,
      color: '#CA8A04',
      emoji: '🟡',
    };
  }

  // Check GREEN rules
  const greenTriggered: string[] = [];
  const greenReasons: string[] = [];
  for (const rule of GREEN_RULES) {
    if (rule.check(state)) {
      greenTriggered.push(rule.id);
      greenReasons.push(rule.reason);
    }
  }

  return {
    level: 'GREEN',
    title: 'Routine',
    subtitle: 'Monitor symptoms at home',
    recommendation:
      'Your symptoms appear mild. Rest, stay hydrated, and monitor for any changes. If symptoms worsen or new symptoms appear, seek medical attention.',
    reasons:
      greenReasons.length > 0
        ? greenReasons
        : ['No immediate danger signs detected'],
    triggeredRules: greenTriggered,
    color: '#16A34A',
    emoji: '🟢',
  };
}
