import { NavLink } from 'react-router';

const icons = {
  dashboard: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
    </svg>
  ),
  categories: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M21 5v6.5H9.33V5H21zm-6.33 14v-6.5H9.33V19h5.34zm1-6.5V19H21v-6.5h-5.33zM8.33 19V5H3v14h5.33z" />
    </svg>
  ),
  inventory: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M10,2H14A2,2 0 0,1 16,4V6H20A2,2 0 0,1 22,8V19A2,2 0 0,1 20,21H4A2,2 0 0,1 2,19V8A2,2 0 0,1 4,6H8V4A2,2 0 0,1 10,2M14,6V4H10V6H14M10.5,17.5L17.09,10.91L15.68,9.5L10.5,14.67L8.41,12.59L7,14L10.5,17.5Z" />
    </svg>
  ),
  invoices: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
    </svg>
  ),
  customers: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z" />
    </svg>
  ),
  suppliers: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z" />
    </svg>
  ),
  users: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
    </svg>
  ),
};

export default function Layout({ user, handleLogout, children }) {
  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: icons.dashboard },
    { to: '/categories', label: 'Categories', icon: icons.categories },
    { to: '/inventory', label: 'Inventory', icon: icons.inventory },
    { to: '/invoices', label: 'Invoices', icon: icons.invoices },
    { to: '/customers', label: 'Customers', icon: icons.customers },
    ...(user?.role === 'admin'
      ? [
          { to: '/suppliers', label: 'Suppliers', icon: icons.suppliers },
          { to: '/users', label: 'Staff', icon: icons.users },
        ]
      : []),
  ];

  return (
    <div className="min-h-dvh bg-subtle lg:grid lg:grid-cols-[var(--sidebar-width)_1fr]">
      {/* Left Sidebar */}
      <aside
        className="offcanvas-lg offcanvas-start w-(--sidebar-width) border-default bg-default lg:sticky lg:top-0 lg:h-dvh lg:border-e"
        tabIndex="-1"
        id="sidebar"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-(--topbar-height) shrink-0 items-center justify-between px-6">
            <div className="flex items-center gap-2 text-[1.3125rem] font-bold text-default">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L22 12L12 22L2 12L12 2Z" fill="#775da6" />
                <path d="M12 6L18 12L12 18L6 12L12 6Z" fill="#ffffff" />
              </svg>
              <span>Makhzan</span>
            </div>
            <button
              type="button"
              className="btn btn-icon size-auto p-0 text-muted lg:hidden"
              data-bs-dismiss="offcanvas"
              data-bs-target="#sidebar"
              aria-label="Close menu"
            >
              ✕
            </button>
          </div>

          <nav className="grow overflow-y-auto px-3 pt-3">
            <div className="list-group gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `list-group-item list-group-item-action flex h-13 items-center gap-2.5 rounded-[10px] border-0 ps-[15px] pe-3 no-underline ${
                      isActive ? 'active font-medium' : ''
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className={isActive ? 'text-primary' : 'text-muted'}>
                        {item.icon}
                      </span>
                      <span className="grow">{item.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </nav>

          <div className="px-6 pt-6 pb-5">
            <p className="mb-1 text-sm font-medium text-default">Makhzan IMS</p>
            <p className="mb-0 text-xs text-muted">Wholesale Inventory System</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="sticky top-0 z-10 flex h-(--topbar-height) items-center gap-4 border-b border-default bg-default px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            className="btn btn-icon size-auto p-0 text-muted lg:hidden"
            data-bs-toggle="offcanvas"
            data-bs-target="#sidebar"
            aria-label="Open menu"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
            </svg>
          </button>

          <div className="hidden w-full max-w-75 md:block">
            <div className="input-group-icon">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="form-control-icon-start start-2 text-muted"
              >
                <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
              </svg>
              <input
                type="search"
                className="form-control h-8 py-0 ps-7.5"
                placeholder="Search..."
              />
            </div>
          </div>

          <div className="ms-auto flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-full bg-primary-lighter text-sm font-bold uppercase text-primary">
                {user?.username?.[0] || 'U'}
              </div>
              <div className="hidden leading-tight sm:block">
                <span className="block text-sm font-medium text-default">
                  {user?.username}
                </span>
                <span className="block text-xs capitalize text-muted">
                  {user?.role}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-outline-neutral min-w-0! px-3"
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="grow p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}