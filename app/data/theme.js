// The saved theme lives on <html data-theme> (set before first paint by the head script in
// nuxt.config) and in localStorage. Call these only in the browser.
export const STORAGE_KEY = 'syahraazly-theme';

export const isDarkTheme = () => document.documentElement.dataset.theme !== 'light';

export function setDarkTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  try { localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light'); } catch (error) { /* storage blocked */ }
}
