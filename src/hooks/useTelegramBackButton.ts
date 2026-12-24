import { useEffect } from 'react';
import { getTelegramWebApp } from '../lib/telegram';

export function useTelegramBackButton(visible: boolean, onBack: () => void): void {
  useEffect(() => {
    const backButton = getTelegramWebApp()?.BackButton;
    if (!backButton) return;

    if (!visible) {
      backButton.hide();
      return;
    }

    backButton.onClick(onBack);
    backButton.show();

    return () => {
      backButton.offClick(onBack);
      backButton.hide();
    };
  }, [visible, onBack]);
}
