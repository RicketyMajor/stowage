// Order = sidebar order. `path` is relative to /app; '' is the index route.
export const modules = [
  { path: '', label: 'Dashboard' },
  { path: 'products', label: 'Products' },
  { path: 'stock', label: 'Stock' },
  { path: 'reports', label: 'Reports' },
  { path: 'staff', label: 'Staff' },
  { path: 'settings', label: 'Settings' },
] as const
