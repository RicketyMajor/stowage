import { useState, type ReactNode } from 'react'
import { NavLink, Outlet } from 'react-router'
import { IconMenu2 } from '@tabler/icons-react'
import { Sheet, SheetBackdrop, SheetContent, SheetOverlay } from 'react-aria-components'
import { Logo } from '@/ui/brand/Logo'
import { Button } from '@/ui/Button'
import { modules } from './modules'
import styles from './AppLayout.module.css'

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Main" className={styles.nav}>
      <ol>
        {modules.map(({ path, label }, i) => (
          <li key={label}>
            <NavLink
              to={path ? `/app/${path}` : '/app'}
              end={!path}
              className={styles.link}
              onClick={onNavigate}
            >
              <span className={styles.number} aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              {label}
            </NavLink>
          </li>
        ))}
      </ol>
    </nav>
  )
}

function RailContent({ foot, onNavigate }: { foot: ReactNode; onNavigate?: () => void }) {
  return (
    <>
      <Logo className={styles.logo} />
      <Nav onNavigate={onNavigate} />
      <div className={styles.foot}>{foot}</div>
    </>
  )
}

// ponytail: the company block (name, DEMO tag) joins the rail with companies in phase 2; the Ctrl K hint with the
// command palette in phase 8.
export function AppLayout({ foot = null }: { foot?: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skip}>
        Skip to content
      </a>
      <header className={styles.topbar}>
        <Button
          variant="ghost"
          aria-label="Open menu"
          icon={<IconMenu2 size={20} aria-hidden />}
          onPress={() => setMenuOpen(true)}
        />
        <Logo />
      </header>
      <aside className={styles.rail}>
        <RailContent foot={foot} />
      </aside>
      <SheetOverlay
        isOpen={menuOpen}
        onOpenChange={setMenuOpen}
        position="left"
        className={styles.drawerOverlay}
      >
        <SheetBackdrop className={styles.backdrop} />
        <Sheet className={styles.drawer}>
          <SheetContent aria-label="Main menu" className={styles.drawerContent}>
            <RailContent foot={foot} onNavigate={() => setMenuOpen(false)} />
          </SheetContent>
        </Sheet>
      </SheetOverlay>
      <main id="main" className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
