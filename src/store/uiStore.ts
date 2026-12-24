import { create } from 'zustand';
import type { AppLanguage } from '../types';

const UI_LANG_KEY = 'linguago_ui_lang';

function readInitialLanguage(): AppLanguage {
  try {
    const raw = window.localStorage.getItem(UI_LANG_KEY);
    if (raw === 'uz' || raw === 'ru' || raw === 'en') {
      return raw;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'uz';
}

interface UiState {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
}

/**
 * Stores only non-sensitive UI preferences (selected language).
 */
export const useUiStore = create<UiState>((set) => ({
  language: readInitialLanguage(),
  setLanguage: (language) => {
    try {
      window.localStorage.setItem(UI_LANG_KEY, language);
    } catch {
      // Ignore storage access errors
    }
    set({ language });
  },
}));
