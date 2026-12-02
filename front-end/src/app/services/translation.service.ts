import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser, DOCUMENT } from '@angular/common';
import { LangCode, LanguageOption, SUPPORTED_LANGUAGES, TRANSLATIONS } from '../i18n/translations';

@Injectable({
  providedIn: 'root'
})
export class TranslationService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly STORAGE_KEY = 'palmtech_lang';

  readonly languages: LanguageOption[] = SUPPORTED_LANGUAGES;
  readonly currentLang = signal<LangCode>('en');

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem(this.STORAGE_KEY) as LangCode | null;
      if (saved && (saved === 'en' || saved === 'fr' || saved === 'ar')) {
        this.setLanguage(saved);
      } else {
        this.applyDocumentAttributes('en');
      }
    }
  }

  setLanguage(lang: LangCode): void {
    this.currentLang.set(lang);
    this.applyDocumentAttributes(lang);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.STORAGE_KEY, lang);
    }
  }

  t(key: string): string {
    const lang = this.currentLang();
    return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS['en']?.[key] ?? key;
  }

  translateDisease(label: string): string {
    if (!label) return '';
    const key = `disease.${label}`;
    const translated = this.t(key);
    return translated === key ? label : translated;
  }

  translateSoilPh(ph: string): string {
    const key = `ph.${ph}`;
    const translated = this.t(key);
    return translated === key ? ph : translated;
  }

  get isRtl(): boolean {
    return this.currentLang() === 'ar';
  }

  private applyDocumentAttributes(lang: LangCode): void {
    const option = this.languages.find((l) => l.code === lang) || this.languages[0];
    this.document.documentElement.lang = option.code;
    this.document.documentElement.dir = option.dir;
  }
}
