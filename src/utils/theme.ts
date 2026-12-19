export type ThemeMode = 'light' | 'dark'

const THEME_STORAGE_KEY = 'roam-theme'

export function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light'
  if (document.documentElement.classList.contains('dark')) return 'dark'
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark'
      ? 'dark'
      : 'light'
  } catch {
    return 'light'
  }
}

export function applyTheme(mode: ThemeMode): void {
  if (typeof window === 'undefined') return
  document.documentElement.classList.toggle('dark', mode === 'dark')
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode)
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (meta) {
    meta.content = mode === 'dark' ? '#161412' : '#F6F3EC'
  }
}
