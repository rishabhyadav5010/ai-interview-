// Web Speech API Helper for Speech-to-Text & Text-to-Speech (Multi-language aware)

export class SpeechEngine {
  private static isSpeaking = false;

  public static isSpeechRecognitionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
  }

  public static isTextToSpeechSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return 'speechSynthesis' in window;
  }

  private static findBestVoice(synth: SpeechSynthesis, langCode: string): SpeechSynthesisVoice | undefined {
    const voices = synth.getVoices();
    if (!voices.length) return undefined;

    const normalized = langCode.toLowerCase();
    const baseLang = normalized.split('-')[0];

    // Prefer natural/Google voices with exact locale match
    const exactNatural = voices.find(
      (v) =>
        v.lang.toLowerCase() === normalized &&
        (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Microsoft'))
    );
    if (exactNatural) return exactNatural;

    // Fallback to any exact locale match
    const exactMatch = voices.find((v) => v.lang.toLowerCase() === normalized);
    if (exactMatch) return exactMatch;

    // Fallback to base language (e.g., hi, es, fr)
    const baseNatural = voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith(baseLang) &&
        (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('David'))
    );
    if (baseNatural) return baseNatural;

    return voices.find((v) => v.lang.toLowerCase().startsWith(baseLang));
  }

  // Text-To-Speech: AI speaks the question in the selected language
  public static speak(
    text: string,
    onStart?: () => void,
    onEnd?: () => void,
    lang: string = 'en-US'
  ): void {
    if (typeof window === 'undefined') return;

    this.stopSpeaking();

    const synth = window.speechSynthesis;
    if (!synth) {
      if (onEnd) onEnd();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.98;
    utterance.pitch = 1.0;
    utterance.lang = lang;

    const matchedVoice = this.findBestVoice(synth, lang);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => {
      this.isSpeaking = true;
      if (onStart) onStart();
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      if (onEnd) onEnd();
    };

    utterance.onerror = () => {
      this.isSpeaking = false;
      if (onEnd) onEnd();
    };

    synth.speak(utterance);
  }

  public static stopSpeaking(): void {
    if (typeof window === 'undefined') return;
    const synth = window.speechSynthesis;
    if (synth && synth.speaking) {
      synth.cancel();
      this.isSpeaking = false;
    }
  }

  // Speech-To-Text: Candidate voice input in the selected language
  public static startListening(
    onResult: (transcript: string, isFinal: boolean) => void,
    onError?: (error: string) => void,
    onEnd?: () => void,
    lang: string = 'en-US'
  ): any {
    if (typeof window === 'undefined') return null;

    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      if (onError) onError('Speech Recognition is not supported in this browser. Please use Google Chrome or Edge.');
      return null;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = lang;

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        if (finalTranscript) {
          onResult(finalTranscript.trim(), true);
        } else if (interimTranscript) {
          onResult(interimTranscript.trim(), false);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (onError) onError(event.error);
      };

      recognition.onend = () => {
        if (onEnd) onEnd();
      };

      recognition.start();
      return recognition;
    } catch (err: any) {
      if (onError) onError(err.message || 'Error starting speech recognition');
      return null;
    }
  }

  public static stopListening(recognitionInstance: any): void {
    if (recognitionInstance) {
      try {
        recognitionInstance.stop();
      } catch {
        // Already stopped
      }
    }
  }
}
