import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Cloud,
  CloudOff,
  FilePlus2,
  Home,
  Moon,
  ScrollText,
  Sun,
  Users,
} from 'lucide-react';
import { useThemeStore } from '@/store/useThemeStore';
import { useAuthStore } from '@/store/useAuthStore';
import { DiceTray } from '@/components/dice/DiceTray';
import { AuthModal } from '@/components/auth/AuthModal';

const NAV_ITEMS = [
  { to: '/', label: 'Início', icon: Home },
  { to: '/fichas', label: 'Fichas', icon: ScrollText },
  { to: '/criar', label: 'Criar', icon: FilePlus2 },
  { to: '/campanhas', label: 'Campanhas', icon: Users },
  { to: '/enciclopedia', label: 'Enciclopédia', icon: BookOpen },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const { theme, toggleTheme } = useThemeStore();
  const { configured, user } = useAuthStore();
  const [showAuth, setShowAuth] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground pb-16 md:pb-0">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-md bg-primary border border-accent/60 flex items-center justify-center font-display font-bold text-accent text-lg shadow">
              S
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-wide block leading-none">
                FichaSkyfall
              </span>
              <span className="text-[10px] uppercase tracking-widest text-muted">
                Skyfall RPG 1.0
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const active =
                to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition ${
                    active
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted hover:text-foreground hover:bg-surface-elevated'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAuth(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-surface-elevated text-xs font-medium text-foreground hover:border-accent transition cursor-pointer"
            >
              {configured ? (
                <Cloud className={`w-3.5 h-3.5 ${user ? 'text-accent' : 'text-muted'}`} />
              ) : (
                <CloudOff className="w-3.5 h-3.5 text-muted" />
              )}
              <span className="hidden sm:inline max-w-28 truncate">
                {user ? user.displayName : configured ? 'Entrar' : 'Offline'}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Alternar tema"
              className="p-2 rounded-md border border-border bg-surface-elevated text-muted hover:text-accent transition cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-border bg-surface/95 backdrop-blur grid grid-cols-5">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active =
            to === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center justify-center py-2 text-[10px] font-medium ${
                active ? 'text-accent' : 'text-muted'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <DiceTray />
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
