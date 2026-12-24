import { useEffect, useRef } from 'react';
import { getTelegramWebApp } from '../lib/telegram';

interface MainButtonOptions {
  text: string;
  visible: boolean;
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
}

export function useTelegramMainButton({
  text,
  visible,
  disabled = false,
  loading = false,
  onClick,
}: MainButtonOptions): void {
  const onClickRef = useRef(onClick);

  useEffect(() => {
    onClickRef.current = onClick;
  }, [onClick]);

  useEffect(() => {
    const mainButton = getTelegramWebApp()?.MainButton;
    if (!mainButton) return;

    const handler = () => {
      onClickRef.current();
    };

    if (!visible) {
      mainButton.hide();
      return;
    }

    mainButton.setText(text);
    if (disabled || loading) {
      mainButton.disable();
    } else {
      mainButton.enable();
    }

    if (loading) {
      mainButton.showProgress(false);
    } else {
      mainButton.hideProgress();
    }

    mainButton.onClick(handler);
    mainButton.show();

    return () => {
      mainButton.offClick(handler);
      mainButton.hideProgress();
      mainButton.hide();
    };
  }, [text, visible, disabled, loading]);
}
