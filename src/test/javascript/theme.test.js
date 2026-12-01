const { loadApp } = require('./setup/loadApp');

const THEME_KEY = 'ops-theme';

function theme(document) {
  return document.documentElement.getAttribute('data-theme');
}

function toggle(document) {
  return document.getElementById('theme-toggle');
}

describe('theme toggle (TODO-231)', () => {
  beforeEach(() => {
    // <html> and localStorage live outside <body>, so loadApp() does not reset them.
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  afterEach(() => {
    delete window.matchMedia;
  });

  test('AC-4: defaults to dark when nothing is stored, even if the OS prefers light', async () => {
    window.matchMedia = (query) => ({
      matches: query === '(prefers-color-scheme: light)',
      media: query,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {}
    });

    const { document } = await loadApp();

    expect(theme(document)).toBe('dark');
    expect(toggle(document).textContent).toBe('Light theme');
  });

  test('AC-1: the header toggle switches dark -> light -> dark and names the theme you will get', async () => {
    const { document } = await loadApp();
    const button = toggle(document);
    expect(document.getElementById('app-header').contains(button)).toBe(true);

    button.click();
    expect(theme(document)).toBe('light');
    expect(button.textContent).toBe('Dark theme');

    button.click();
    expect(theme(document)).toBe('dark');
    expect(button.textContent).toBe('Light theme');
  });

  test('AC-3: the choice is saved to localStorage and restored on the next load', async () => {
    const first = await loadApp();
    toggle(first.document).click();
    expect(localStorage.getItem(THEME_KEY)).toBe('light');

    document.documentElement.removeAttribute('data-theme');
    const second = await loadApp();
    expect(theme(second.document)).toBe('light');
    expect(toggle(second.document).textContent).toBe('Dark theme');
  });
});
