// SwasthyaVani — Demo Scenarios
// 3 predefined Tamil scenarios for hackathon demonstration.
// Demo mode uses full PatientState + QuestionEngine + TriageEngine pipeline.
// Nothing is bypassed.

import { SupportedLanguage } from '../brain/patientState';

export interface DemoScenario {
  id: string;
  title: string;
  description: string;
  language: SupportedLanguage;
  age: number;
  gender: 'male' | 'female';
  initialTranscript: string;
  chiefComplaint: string;
  expectedTriageLevel: 'RED' | 'ORANGE' | 'YELLOW' | 'GREEN';
  questionResponses: Record<string, string>; // questionId → auto-response
  icon: string;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'scenario_1_emergency',
    title: 'Scenario 1: Emergency',
    description: 'Fever + Breathing Difficulty → RED',
    language: 'ta',
    age: 52,
    gender: 'male',
    initialTranscript:
      'நேற்று முதல் காய்ச்சல் இருக்கு. மூச்சு விட கஷ்டமா இருக்கு.',
    chiefComplaint: 'fever with breathing difficulty',
    expectedTriageLevel: 'RED',
    questionResponses: {
      breathing_difficulty: 'ஆம் (Yes)',
      fever_duration: '1 day',
      chest_pain: 'இல்லை (No)',
    },
    icon: '🔴',
  },
  {
    id: 'scenario_2_moderate',
    title: 'Scenario 2: Moderate',
    description: 'Fever + Fatigue → YELLOW',
    language: 'ta',
    age: 35,
    gender: 'female',
    initialTranscript:
      'எனக்கு fever இருக்கு. உடம்பு சோர்வா இருக்கு. தலைவலியும் இருக்கு.',
    chiefComplaint: 'fever with fatigue and headache',
    expectedTriageLevel: 'YELLOW',
    questionResponses: {
      fever_duration: '2 days',
      fever_temperature: 'இல்லை (No)',
      breathing_difficulty: 'இல்லை (No)',
      chest_pain: 'இல்லை (No)',
    },
    icon: '🟡',
  },
  {
    id: 'scenario_3_mild',
    title: 'Scenario 3: Mild',
    description: 'Cold + Cough → GREEN',
    language: 'ta',
    age: 28,
    gender: 'female',
    initialTranscript:
      'கொஞ்சம் இருமல் இருக்கு. மூக்கு ஒழுகுது. வேற ஒண்ணும் இல்லை.',
    chiefComplaint: 'mild cold and cough',
    expectedTriageLevel: 'GREEN',
    questionResponses: {
      breathing_difficulty: 'இல்லை (No)',
      chest_pain: 'இல்லை (No)',
      fever_duration: 'இல்லை (No fever)',
    },
    icon: '🟢',
  },
];

export function getDemoScenarioById(id: string): DemoScenario | undefined {
  return DEMO_SCENARIOS.find((s) => s.id === id);
}
