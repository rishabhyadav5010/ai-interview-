export interface InterviewLanguage {
  code: string;        // BCP-47 tag used by Web Speech API (TTS + STT)
  name: string;        // English name
  nativeName: string;  // Native script label
  shortLabel: string;  // Compact code badge (e.g., EN, HI, ES)
  region: string;      // Region / dialect hint
}

export const INTERVIEW_LANGUAGES: InterviewLanguage[] = [
  { code: 'en-US', name: 'English', nativeName: 'English (US)', shortLabel: 'EN', region: 'United States' },
  { code: 'hi-IN', name: 'Hindi', nativeName: 'हिन्दी', shortLabel: 'HI', region: 'India' },
  { code: 'es-ES', name: 'Spanish', nativeName: 'Español', shortLabel: 'ES', region: 'Spain / Global' },
  { code: 'fr-FR', name: 'French', nativeName: 'Français', shortLabel: 'FR', region: 'France' },
  { code: 'de-DE', name: 'German', nativeName: 'Deutsch', shortLabel: 'DE', region: 'Germany' },
  { code: 'pt-BR', name: 'Portuguese', nativeName: 'Português', shortLabel: 'PT', region: 'Brazil' },
  { code: 'zh-CN', name: 'Mandarin Chinese', nativeName: '中文 (简体)', shortLabel: 'ZH', region: 'China' },
  { code: 'ja-JP', name: 'Japanese', nativeName: '日本語', shortLabel: 'JA', region: 'Japan' },
  { code: 'ko-KR', name: 'Korean', nativeName: '한국어', shortLabel: 'KO', region: 'South Korea' },
  { code: 'ar-SA', name: 'Arabic', nativeName: 'العربية', shortLabel: 'AR', region: 'Saudi Arabia' },
  { code: 'ru-RU', name: 'Russian', nativeName: 'Русский', shortLabel: 'RU', region: 'Russia' },
  { code: 'it-IT', name: 'Italian', nativeName: 'Italiano', shortLabel: 'IT', region: 'Italy' },
];

export const DEFAULT_LANGUAGE_CODE = 'en-US';

export function getLanguageByCode(code?: string): InterviewLanguage {
  if (!code) return INTERVIEW_LANGUAGES[0];
  return (
    INTERVIEW_LANGUAGES.find((lang) => lang.code === code) ||
    INTERVIEW_LANGUAGES[0]
  );
}
