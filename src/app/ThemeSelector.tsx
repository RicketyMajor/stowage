import { IconDeviceDesktop, IconMoon, IconSun } from '@tabler/icons-react'
import { Segmented } from '@/ui/Segmented'
import { useUiStore, type Theme } from './uiStore'

const options = [
  { id: 'system', label: 'System theme', icon: <IconDeviceDesktop size={16} aria-hidden /> },
  { id: 'light', label: 'Light theme', icon: <IconSun size={16} aria-hidden /> },
  { id: 'dark', label: 'Dark theme', icon: <IconMoon size={16} aria-hidden /> },
]

export function ThemeSelector() {
  const theme = useUiStore((s) => s.theme)
  const setTheme = useUiStore((s) => s.setTheme)
  return (
    <Segmented
      label="Theme"
      options={options}
      value={theme}
      onChange={(v) => setTheme(v as Theme)}
      iconOnly
      tone="rail"
    />
  )
}
