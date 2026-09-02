// SwasthyaVani — Translation Service Interface + Implementations

export interface TranslationService {
  name: string;
  isMock: boolean;
  translate(
    text: string,
    fromLang: string,
    toLang: string
  ): Promise<string>;
  isAvailable(): Promise<boolean>;
}

// ============================================================
// MOCK TRANSLATION SERVICE
// ============================================================
export class MockTranslationService implements TranslationService {
  name = 'MockTranslationService (Demo Mode)';
  isMock = true;

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async translate(
    text: string,
    fromLang: string,
    toLang: string
  ): Promise<string> {
    await delay(300);
    // For demo, return the text as-is (it's already English in the summary)
    // Real service would use IndicTrans2 or Sarvam API
    if (fromLang === toLang) return text;
    return `[${toLang.toUpperCase()} translation of: ${text.substring(0, 50)}...]`;
  }
}

// ============================================================
// IndicTrans2 Service Stub (offline)
// ============================================================
export class IndicTransService implements TranslationService {
  name = 'IndicTransService (IndicTrans2 offline)';
  isMock = false;

  async isAvailable(): Promise<boolean> {
    return false; // TODO: Check model availability
  }

  async translate(
    _text: string,
    _fromLang: string,
    _toLang: string
  ): Promise<string> {
    throw new Error('IndicTransService not yet implemented.');
  }
}

// ============================================================
// Sarvam API Translation Service (online enhancement)
// ============================================================
export class SarvamTranslationService implements TranslationService {
  name = 'SarvamTranslationService (online)';
  isMock = false;
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async isAvailable(): Promise<boolean> {
    return Boolean(this.apiKey);
  }

  async translate(
    text: string,
    fromLang: string,
    toLang: string
  ): Promise<string> {
    // TODO: Implement Sarvam API call
    throw new Error('SarvamTranslationService not yet implemented.');
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
