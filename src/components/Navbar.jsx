import { NavLink } from 'react-router';

export default function Layout({ user, handleLogout, children }) {
  const navItems = [
    { to: '/dashboard', label: 'Overview' },
    { to: '/categories', label: 'Categories' },
    { to: '/inventory', label: 'Inventory' },
    { to: '/invoices', label: 'Invoices' },
    { to: '/customers', label: 'Customers' },
    ...(user?.role === 'admin'
      ? [
          { to: '/suppliers', label: 'Suppliers' },
          { to: '/users', label: 'Staff' },
        ]
      : []),
  ];

  return (
    <div className="min-h-dvh bg-subtle lg:grid lg:grid-cols-[var(--sidebar-width)_1fr]">
      {/* Sidebar */}
      <aside
        className="offcanvas-lg offcanvas-start w-(--sidebar-width) border-default bg-default lg:sticky lg:top-0 lg:h-dvh lg:border-e"
        tabIndex="-1"
        id="sidebar"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-(--topbar-height) shrink-0 items-center justify-between px-6">
            <span className="text-[1.3125rem] font-bold text-default">Makhzan</span>
            <button
              type="button"
              className="btn btn-icon size-auto p-0 text-muted lg:hidden"
              data-bs-dismiss="offcanvas"
              data-bs-target="#sidebar"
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
                    `list-group-item list-group-item-action flex h-13 items-center rounded-[10px] border-0 ps-[15px] pe-3 ${
                      isActive ? 'active font-medium' : ''
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </nav>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="sticky top-0 z-10 flex h-(--topbar-height) items-center gap-4 border-b border-default bg-default px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            className="btn btn-icon size-auto p-0 text-muted lg:hidden"
            data-bs-toggle="offcanvas"
            data-bs-target="#sidebar"
          >
            ☰
          </button>

          <div className="ms-auto flex items-center gap-4">
            <div className="text-end leading-tight">
              <span className="block text-sm font-medium text-default">{user?.username}</span>
              <span className="block text-xs capitalize text-muted">{user?.role}</span>
            </div>
            <button type="button" onClick={handleLogout} className="btn btn-outline-neutral min-w-0! px-3">
              Sign Out
            </button>
          </div>
        </header>

        <main className="grow p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}