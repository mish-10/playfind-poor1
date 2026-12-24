import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { PageRoute } from '../types';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'register', label: 'Register Athlete' },
  { id: 'directory', label: 'Athlete Directory' },
  { id: 'sports', label: 'Sports' },
  { id: 'opportunities', label: 'Opportunities' },
];

export function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const { user, authReady, signingIn, signInWithGoogle, signOutUser } =
    useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = (page: PageRoute) => {
    onNavigate(page);
    setMenuOpen(false);
  };

  return (
    <header className="bg-white border-b border-slate-300">
      <div className="bg-[#0f2b4c] text-sky-100 text-xs py-1 px-4">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>PLAYFIND – Local Sports Talent Directory</span>
          <span>Simple Community Sports Information Portal</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="text-left flex items-center gap-2 cursor-pointer"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 bg-sky-600 text-white font-bold text-sm rounded">
            PF
          </span>
          <div>
            <span className="block text-lg font-bold text-[#0f2b4c] leading-tight">
              PLAYFIND
            </span>
            <span className="block text-[11px] text-slate-600 leading-tight">
              Local Sports Directory
            </span>
          </div>
        </button>

        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentPage === item.id ||
              (item.id === 'directory' && currentPage === 'profile');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`px-3 py-2 text-sm font-medium rounded cursor-pointer ${
                  isActive
                    ? 'bg-sky-100 text-[#0f2b4c] border border-sky-300'
                    : 'text-slate-700 hover:bg-slate-100 border border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {authReady && user ? (
            <div className="flex items-center gap-2">
              <span
                className="text-xs text-slate-600 max-w-[140px] truncate"
                title={user.email ?? 'Signed in user'}
              >
                {user.displayName || user.email}
              </span>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="px-3 py-1.5 text-xs font-medium text-[#0f2b4c] bg-slate-100 border border-slate-300 rounded hover:bg-slate-200 cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={!authReady || signingIn}
              onClick={() => void signInWithGoogle()}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-sky-600 rounded hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
            >
              {signingIn ? 'Signing in...' : 'Sign In'}
            </button>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((open) => !open)}
          className="md:hidden p-2 border border-slate-300 rounded text-[#0f2b4c] hover:bg-slate-100 cursor-pointer"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-slate-50 px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentPage === item.id ||
              (item.id === 'directory' && currentPage === 'profile');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`block w-full text-left px-3 py-2 text-sm font-medium rounded cursor-pointer ${
                  isActive
                    ? 'bg-sky-100 text-[#0f2b4c] border border-sky-300'
                    : 'text-slate-700 hover:bg-white border border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-slate-200 mt-2">
            {authReady && user ? (
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-xs text-slate-600 truncate">
                  {user.displayName || user.email}
                </span>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="px-3 py-1.5 text-xs font-medium text-[#0f2b4c] bg-white border border-slate-300 rounded cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={!authReady || signingIn}
                onClick={() => void signInWithGoogle()}
                className="w-full px-3 py-2 text-sm font-semibold text-white bg-sky-600 rounded hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
              >
                {signingIn ? 'Signing in...' : 'Sign In with Google'}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
