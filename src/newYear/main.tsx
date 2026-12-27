import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './newYear.css';
import { NewYearApp } from './NewYearApp';

interface MinimalTelegramWebApp {
  initData?: string;
  ready?: () => void;
  expand?: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  disableVerticalSwipes?: () => void;
  BackButton?: { hide?: () => void };
}

function initTelegramMiniAppIfPresent() {
  const rawHash = location.hash.startsWith('#') ? location.hash.slice(1) : location.hash;
  const inTelegram =
    Boolean((window as unknown as { Telegram?: { WebApp?: MinimalTelegramWebApp } }).Telegram?.WebApp?.initData) ||
    new URLSearchParams(rawHash).has('tgWebAppData') ||
    new URLSearchParams(location.search).has('tgWebAppData');
  if (!inTelegram) return;

  const configure = () => {
    const app = (window as unknown as { Telegram?: { WebApp?: MinimalTelegramWebApp } }).Telegram?.WebApp;
    if (!app) return;
    try {
      app.ready?.();
      app.expand?.();
      app.setHeaderColor?.('#ebe0cc');
      app.setBackgroundColor?.('#ebe0cc');
      app.disableVerticalSwipes?.();
      app.BackButton?.hide?.();
    } catch {
      // Telegram chrome theming is optional.
    }
  };

  if ((window as unknown as { Telegram?: { WebApp?: MinimalTelegramWebApp } }).Telegram?.WebApp) {
    configure();
    return;
  }

  const script = document.createElement('script');
  script.src = 'https://telegram.org/js/telegram-web-app.js?64';
  script.async = true;
  script.onload = configure;
  document.head.append(script);
}

initTelegramMiniAppIfPresent();

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <NewYearApp />
    </StrictMode>,
  );
}
