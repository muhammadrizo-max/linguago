function getWebApp(): TelegramWebApp | undefined {
  return window.Telegram?.WebApp;
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6;
}

export function getTelegramWebApp(): TelegramWebApp | undefined {
  return getWebApp();
}

export function getTelegramInitData(): string {
  return getWebApp()?.initData ?? '';
}

export function applyTelegramTheme(): void {
  const webApp = getWebApp();
  const root = document.documentElement;
  if (!webApp) return;

  const p = webApp.themeParams;
  if (p.bg_color) {
    root.style.setProperty('--tg-bg', p.bg_color);
  }
  if (p.text_color) {
    root.style.setProperty('--tg-text', p.text_color);
  }
  if (p.hint_color) {
    root.style.setProperty('--tg-hint', p.hint_color);
  }
  if (p.button_color) {
    root.style.setProperty('--tg-button', p.button_color);
  }
  if (p.button_text_color) {
    root.style.setProperty('--tg-button-text', p.button_text_color);
  }
  if (p.secondary_bg_color) {
    root.style.setProperty('--tg-secondary-bg', p.secondary_bg_color);
    root.style.setProperty('--tg-surface', p.secondary_bg_color);
  }

  const light =
    webApp.colorScheme === 'light' ||
    (p.bg_color ? isLightHex(p.bg_color) : false);

  root.style.colorScheme = light ? 'light' : 'dark';
  root.style.setProperty(
    '--tg-border',
    light ? 'rgba(15, 23, 42, 0.12)' : 'rgba(148, 163, 184, 0.14)',
  );
}

export function initTelegramWebApp(): () => void {
  const webApp = getWebApp();
  if (!webApp) {
    return () => {};
  }

  webApp.ready();
  webApp.expand();
  applyTelegramTheme();

  const handleThemeChange = () => {
    applyTelegramTheme();
  };

  webApp.onEvent('themeChanged', handleThemeChange);
  return () => {
    webApp.offEvent('themeChanged', handleThemeChange);
  };
}

export function hapticNotification(type: 'success' | 'error' | 'warning'): void {
  try {
    getWebApp()?.HapticFeedback?.notificationOccurred(type);
  } catch {
    // Ignore outside Telegram
  }
}

export function hapticImpact(style: 'light' | 'medium' = 'light'): void {
  try {
    getWebApp()?.HapticFeedback?.impactOccurred(style);
  } catch {
    // Ignore outside Telegram
  }
}

export function openExternalLink(url: string): void {
  const webApp = getWebApp();
  if (webApp?.openLink) {
    webApp.openLink(url);
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function openTelegramShareLink(url: string, text?: string): void {
  const shareUrl = text
    ? `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
    : `https://t.me/share/url?url=${encodeURIComponent(url)}`;
  const webApp = getWebApp();
  if (webApp?.openTelegramLink) {
    webApp.openTelegramLink(shareUrl);
    return;
  }
  window.open(shareUrl, '_blank', 'noopener,noreferrer');
}
