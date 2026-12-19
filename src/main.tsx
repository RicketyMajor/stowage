import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import '@/ui/base.css'
import '@/app/uiStore'
import { AppLayout } from '@/app/AppLayout'
import { modules } from '@/app/modules'
import { Placeholder } from '@/app/Placeholder'
import { ThemeSelector } from '@/app/ThemeSelector'

// ponytail: placeholder pages until each module's phase; the landing page (phase 9) replaces the redirect.
const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/app" replace /> },
  {
    path: '/app',
    element: <AppLayout foot={<ThemeSelector />} />,
    children: modules.map(({ path, label }) =>
      path
        ? { path, element: <Placeholder label={label} /> }
        : { index: true, element: <Placeholder label={label} /> },
    ),
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
