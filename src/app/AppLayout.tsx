import { NavLink, Outlet } from 'react-router'
import { modules } from './modules'

export function AppLayout() {
  return (
    <>
      <nav aria-label="Main">
        <ul>
          {modules.map(({ path, label }) => (
            <li key={label}>
              <NavLink to={path ? `/app/${path}` : '/app'} end={!path}>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main>
        <Outlet />
      </main>
    </>
  )
}
