import type { AppLanguage } from '../types';
import { useAuthStore } from '../store/authStore';
import { useUiStore } from '../store/uiStore';
import { en } from './en';
import { ru } from './ru';
import { uz, type Translations } from './uz';

const DICTIONARIES: Record<AppLanguage, Translations> = {
  uz,
  ru,
  en,
};

export function getDictionary(lang: AppLanguage): Translations {
  return DICTIONARIES[lang];
}

export function useT(): Translations {
  const userLang = useAuthStore((s) => s.user?.language);
  const uiLang = useUiStore((s) => s.language);
  const activeLang: AppLanguage = userLang ?? uiLang ?? 'uz';
  return DICTIONARIES[activeLang];
}
