// SwasthyaVani — App Context
// Global state management for consultation flow

import React, { createContext, useContext, useState, useCallback } from 'react';
import { PatientState, SupportedLanguage, createPatientState } from '../brain/patientState';
import { TriageResult } from '../triage/triageEngine';
import { DoctorSummary } from '../utils/doctorSummary';
import { MockAIService } from '../services/ai/AIService';
import { MockSpeechService } from '../services/speech/SpeechService';
import { MockTranslationService } from '../services/translation/TranslationService';

const mockAI = new MockAIService();
const mockSpeech = new MockSpeechService();
const mockTranslation = new MockTranslationService();

interface AppContextType {
  // Language
  selectedLanguage: SupportedLanguage;
  setSelectedLanguage: (lang: SupportedLanguage) => void;

  // Consultation state
  patientState: PatientState | null;
  setPatientState: (state: PatientState | null) => void;

  // Triage result
  triageResult: TriageResult | null;
  setTriageResult: (result: TriageResult | null) => void;

  // Doctor summary
  doctorSummary: DoctorSummary | null;
  setDoctorSummary: (summary: DoctorSummary | null) => void;

  // Services
  aiService: typeof mockAI;
  speechService: typeof mockSpeech;
  translationService: typeof mockTranslation;

  // Network status
  isOnline: boolean;
  setIsOnline: (online: boolean) => void;

  // Demo mode
  isDemoMode: boolean;
  setIsDemoMode: (demo: boolean) => void;

  // Start new consultation
  startNewConsultation: (
    age: number,
    language: SupportedLanguage,
    chiefComplaint: string,
    gender?: PatientState['gender']
  ) => PatientState;

  // Reset
  resetConsultation: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>('ta');
  const [patientState, setPatientState] = useState<PatientState | null>(null);
  const [triageResult, setTriageResult] = useState<TriageResult | null>(null);
  const [doctorSummary, setDoctorSummary] = useState<DoctorSummary | null>(null);
  const [isOnline, setIsOnline] = useState(false); // Default offline
  const [isDemoMode, setIsDemoMode] = useState(true); // Demo mode by default

  const startNewConsultation = useCallback(
    (
      age: number,
      language: SupportedLanguage,
      chiefComplaint: string,
      gender?: PatientState['gender']
    ): PatientState => {
      const id = generateId();
      const state = createPatientState(id, language, age, chiefComplaint);
      const withGender = gender ? { ...state, gender } : state;
      setPatientState(withGender);
      setTriageResult(null);
      setDoctorSummary(null);
      return withGender;
    },
    []
  );

  const resetConsultation = useCallback(() => {
    setPatientState(null);
    setTriageResult(null);
    setDoctorSummary(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        selectedLanguage,
        setSelectedLanguage,
        patientState,
        setPatientState,
        triageResult,
        setTriageResult,
        doctorSummary,
        setDoctorSummary,
        aiService: mockAI,
        speechService: mockSpeech,
        translationService: mockTranslation,
        isOnline,
        setIsOnline,
        isDemoMode,
        setIsDemoMode,
        startNewConsultation,
        resetConsultation,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}

function generateId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 12; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}
