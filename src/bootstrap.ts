function isNewYearStartParam(): boolean {
  try {
    const search = new URLSearchParams(location.search);
    if (search.get('tgWebAppStartParam') === 'ny2027' || search.get('startapp') === 'ny2027') {
      return true;
    }
    const rawHash = location.hash.startsWith('#') ? location.hash.slice(1) : location.hash;
    if (rawHash) {
      const hashParams = new URLSearchParams(rawHash);
      if (hashParams.get('tgWebAppStartParam') === 'ny2027') return true;
      const webAppData = hashParams.get('tgWebAppData');
      if (webAppData && new URLSearchParams(webAppData).get('start_param') === 'ny2027') {
        return true;
      }
    }
    const unsafe = (
      window as unknown as { Telegram?: { WebApp?: { initDataUnsafe?: { start_param?: string } } } }
    ).Telegram?.WebApp?.initDataUnsafe;
    if (unsafe?.start_param === 'ny2027') return true;
  } catch {
    return false;
  }
  return false;
}

if (isNewYearStartParam()) {
  const target = new URL(`ny/${location.hash}`, location.href);
  location.replace(target.href);
} else {
  void import('./styles/game.css');
  // Keep a recovery screen available even if loading an application module fails.
  void import('./main').catch((error: unknown) => {
    console.error('Не удалось загрузить игру:', error);
    const root = document.getElementById('root');
    if (!root) return;
    const main = document.createElement('main');
    main.className = 'game-shell';
    const section = document.createElement('section');
    section.className = 'page-content recovery';
    section.setAttribute('role', 'alert');
    const title = document.createElement('h1');
    title.textContent = 'Не удалось загрузить игру';
    const text = document.createElement('p');
    text.textContent =
      'Сохранения не удалены. Обнови страницу, чтобы загрузить актуальные файлы игры.';
    const button = document.createElement('button');
    button.className = 'primary';
    button.textContent = 'Обновить игру';
    button.onclick = () => location.reload();
    const details = document.createElement('pre');
    details.className = 'boot-error';
    details.textContent = error instanceof Error ? error.message : String(error);
    section.append(title, text, button, details);
    main.append(section);
    root.replaceChildren(main);
  });
}
