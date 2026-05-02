import { FolderKanban, LayoutDashboard, ListChecks, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/my-tasks', label: 'My Tasks', icon: ListChecks }
];

const NavItems = ({ onClick }) => (
  <nav className="space-y-1">
    {links.map((item) => {
      const Icon = item.icon;
      return (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onClick}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
              isActive ? 'bg-teal-700 text-white' : 'text-stone-700 hover:bg-stone-200'
            }`
          }
        >
          <Icon size={18} aria-hidden="true" />
          {item.label}
        </NavLink>
      );
    })}
  </nav>
);

const AppLayout = () => {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-stone-200 bg-white px-4 py-5 lg:block">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-teal-700 text-lg font-bold text-white">TT</div>
          <div>
            <p className="text-base font-bold">Team Tasks</p>
            <p className="text-xs uppercase tracking-wide text-stone-500">{user?.role}</p>
          </div>
        </div>
        <NavItems />
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <button className="btn-secondary px-3 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <Menu size={18} />
            </button>
            <div>
              <p className="text-sm text-stone-500">Signed in as</p>
              <p className="text-sm font-semibold text-stone-900">{user?.name}</p>
            </div>
            <button className="btn-secondary" onClick={logout}>
              <LogOut size={16} aria-hidden="true" />
              Logout
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-stone-900/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white p-5 shadow-soft">
            <div className="mb-8 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-teal-700 text-lg font-bold text-white">TT</div>
                <p className="font-bold">Team Tasks</p>
              </div>
              <button className="btn-secondary px-3" onClick={() => setMobileOpen(false)} aria-label="Close navigation">
                <X size={18} />
              </button>
            </div>
            <NavItems onClick={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}
    </div>
  );
};

export default AppLayout;
