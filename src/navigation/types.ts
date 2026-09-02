// SwasthyaVani — Navigation Types

export type RootStackParamList = {
  Splash: undefined;
  Home: undefined;
  LanguageSelection: { fromHome?: boolean };
  PatientIntake: undefined;
  VoiceConversation: undefined;
  SymptomConfirmation: { transcript: string; questionId?: string };
  TriageResult: undefined;
  DoctorSummary: undefined;
  ConsultationHistory: undefined;
  Settings: undefined;
  DemoSelection: undefined;
};
