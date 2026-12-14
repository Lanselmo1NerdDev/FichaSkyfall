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
import {
  DiamondDivider,
  ShatteredBadge,
  SkyfallDisplayText,
  SkyfallPageFooter,
  SkyfallPageSideOrnaments,
} from '@/components/ui/SkyfallOrnaments';

const NAV_ITEMS = [
  { to: '/', label: 'Início', icon: Home },
  { to: '/fichas', label: 'Fichas', icon: ScrollText },
  { to: '/criar', label: 'Criar', icon: FilePlus2 },
  { to: '/campanhas', label: 'Campanhas', icon: Users },
  { to: '/enciclopedia', label: 'Enciclopédia', icon: BookOpen },
] as const;

function getPageFooterMeta(pathname: string): { code: string; label: string } {
  if (pathname === '/') return { code: '01', label: 'Introdução' };
  if (pathname.startsWith('/fichas')) return { code: '02', label: 'Minhas Fichas' };
  if (pathname.startsWith('/criar')) return { code: '03', label: 'Criação de Personagem' };
  if (pathname.startsWith('/ficha/')) return { code: '04', label: 'Ficha de Personagem' };
  if (pathname.startsWith('/campanhas') || pathname.startsWith('/join')) {
    return { code: '05', label: 'Campanhas e Mesas' };
  }
  if (pathname.startsWith('/enciclopedia')) return { code: '06', label: 'Regras do Jogo' };
  return { code: '1.0', label: 'Opath' };
}

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const { theme, toggleTheme } = useThemeStore();
  const { configured, user } = useAuthStore();
  const [showAuth, setShowAuth] = useState(false);

  const footerMeta = getPageFooterMeta(location.pathname);

  return (
    <div className="min-h-screen flex flex-col text-foreground pb-16 md:pb-0 relative">
      {/* Ornamentos laterais inspirados nas páginas 10 e 11 do Livro Básico */}
      <SkyfallPageSideOrnaments />

      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur border-b border-border shadow-xs">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <ShatteredBadge className="w-10 h-11 text-base transition-transform group-hover:scale-105">
              S
            </ShatteredBadge>
            <div>
              <SkyfallDisplayText
                text="FichaSkyfall"
                className="text-base sm:text-lg font-extrabold text-primary dark:text-accent block leading-none"
              />
              <span className="text-[10px] uppercase tracking-[0.18em] text-muted font-semibold mt-0.5 block">
                Skyfall RPG · 1.0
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
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-sm font-semibold transition ${
                    active
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted hover:text-primary dark:hover:text-accent hover:bg-surface-elevated/80'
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-surface-elevated/80 text-xs font-semibold text-foreground hover:border-primary dark:hover:border-accent transition cursor-pointer"
            >
              {configured ? (
                <Cloud
                  className={`w-3.5 h-3.5 ${
                    user ? 'text-primary dark:text-accent' : 'text-muted'
                  }`}
                />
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
              title={
                theme === 'dark'
                  ? 'Mudar para Modo Livro (Pergaminho)'
                  : 'Mudar para Modo Eclipse (Escuro)'
              }
              className="p-2 rounded-md border border-border bg-surface-elevated/80 text-muted hover:text-primary dark:hover:text-accent hover:border-primary dark:hover:border-accent transition cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
        <DiamondDivider className="opacity-45" />
      </header>

      {/* Main Content */}
      <main className="relative z-20 flex-1 max-w-7xl w-full mx-auto px-4 py-6 sm:py-8">
        {children}
      </main>

      {/* Rodapé editorial de página do livro */}
      <SkyfallPageFooter sectionLabel={footerMeta.label} pageCode={footerMeta.code} />

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-border bg-surface/95 backdrop-blur grid grid-cols-5 shadow-lg">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active =
            to === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center justify-center py-2 text-[10px] font-semibold transition ${
                active
                  ? 'text-primary dark:text-accent bg-primary/10'
                  : 'text-muted'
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
