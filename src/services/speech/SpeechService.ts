// SwasthyaVani — Speech Service Interface + Mock Implementation
// The real service will use Whisper.cpp via whisper.rn.
// The mock provides realistic transcription simulation.

export interface SpeechService {
  name: string;
  isMock: boolean;
  startRecording(): Promise<void>;
  stopRecording(): Promise<string>; // Returns transcribed text
  transcribeAudio(audioPath: string): Promise<string>;
  isAvailable(): Promise<boolean>;
}

// ============================================================
// MOCK SPEECH SERVICE — Simulates Whisper.cpp
// ============================================================
export class MockSpeechService implements SpeechService {
  name = 'MockSpeechService (Demo Mode)';
  isMock = true;
  private recordingStart: number = 0;

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async startRecording(): Promise<void> {
    this.recordingStart = Date.now();
    // Simulate mic permission + recording start
    await delay(200);
  }

  async stopRecording(): Promise<string> {
    const duration = Date.now() - this.recordingStart;
    // Simulate Whisper processing time (~1-2s)
    await delay(1500 + Math.random() * 500);
    
    // Return placeholder — in demo mode the user types manually
    // or demo scenarios inject the transcript
    return '[Recording received — using demo transcript]';
  }

  async transcribeAudio(_audioPath: string): Promise<string> {
    await delay(2000);
    return 'நேற்று முதல் காய்ச்சல் இருக்கு';
  }
}

// ============================================================
// Whisper Speech Service Stub (whisper.rn / whisper.cpp)
// ============================================================
export class WhisperSpeechService implements SpeechService {
  name = 'WhisperSpeechService (whisper.cpp)';
  isMock = false;

  async isAvailable(): Promise<boolean> {
    // TODO: Check if whisper model is loaded
    return false;
  }

  async startRecording(): Promise<void> {
    throw new Error('WhisperSpeechService not yet implemented.');
  }

  async stopRecording(): Promise<string> {
    throw new Error('WhisperSpeechService not yet implemented.');
  }

  async transcribeAudio(_audioPath: string): Promise<string> {
    throw new Error('WhisperSpeechService not yet implemented.');
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
