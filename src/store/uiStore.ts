import { create } from 'zustand';
import type { AppLanguage, WordStudyMode, WordsViewMode } from '../types';

const UI_LANG_KEY = 'ui_lang';
const WORDS_VIEW_KEY = 'words_view';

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

function readInitialWordsView(): WordsViewMode {
  try {
    const raw = window.localStorage.getItem(WORDS_VIEW_KEY);
    if (
      raw === 'list' ||
      raw === 'xaxis' ||
      raw === 'flip' ||
      raw === 'swipe' ||
      raw === 'units'
    ) {
      return raw;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'list';
}

interface UiState {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  wordsView: WordsViewMode;
  lastWordStudyMode: WordStudyMode;
  setWordsView: (mode: WordsViewMode) => void;
}

/**
 * Stores only non-sensitive UI preferences (ui_lang, words_view).
 */
export const useUiStore = create<UiState>((set) => {
  const initialView = readInitialWordsView();
  return {
    language: readInitialLanguage(),
    setLanguage: (language) => {
      try {
        window.localStorage.setItem(UI_LANG_KEY, language);
      } catch {
        // Ignore storage access errors
      }
      set({ language });
    },
    wordsView: initialView,
    lastWordStudyMode: initialView === 'units' ? 'xaxis' : initialView,
    setWordsView: (wordsView) => {
      try {
        window.localStorage.setItem(WORDS_VIEW_KEY, wordsView);
      } catch {
        // Ignore storage access errors
      }
      set((state) => ({
        wordsView,
        lastWordStudyMode:
          wordsView === 'units' ? state.lastWordStudyMode : wordsView,
      }));
    },
  };
});
