import { onBeforeUnmount, ref } from 'vue'

export function useTheme() {
  const theme = ref('light')
  const systemTheme = matchMedia('(prefers-color-scheme: dark)')

  function applyTheme() {
    document.documentElement.dataset.theme =
      theme.value === 'dark' || (theme.value === 'system' && systemTheme.matches) ? 'dark' : 'light'
  }

  function setTheme(value) {
    theme.value = value
    applyTheme()
    try {
      localStorage.setItem('signa-theme', value)
    } catch {
      // The selection still applies when browser storage is blocked.
    }
  }

  try {
    const savedTheme = localStorage.getItem('signa-theme')
    if (['light', 'dark', 'system'].includes(savedTheme)) theme.value = savedTheme
  } catch {
    // Use the default appearance when browser storage is blocked.
  }
  applyTheme()
  systemTheme.addEventListener('change', applyTheme)

  onBeforeUnmount(() => systemTheme.removeEventListener('change', applyTheme))
  return { theme, setTheme }
}
