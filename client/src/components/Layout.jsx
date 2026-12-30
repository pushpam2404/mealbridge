import { api } from '../lib/api';
import { useNow } from '../hooks/useNow';
import { useAsync } from '../hooks/useAsync';
import { HandoverMoment } from './depth/HandoverMoment';
import { BackRail } from './depth/BackRail';
import { Streets } from './backdrop/Streets';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import clsx from 'clsx';
import { LogOut, Menu, Moon, Plus, Sun, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../hooks/useTheme';
import { Logo } from './Logo';
import { Button, Container } from './ui';

const REPO_URL = 'https://github.com/pushpam2404/mealbridge';

function NavItem({ to, children, onClick, indicator = 'nav-underline', mobile = false }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        clsx(
          'relative rounded-md px-3 font-semibold transition-colors',
          mobile ? 'flex min-h-12 items-center text-base' : 'py-2 text-[0.95rem]',
          isActive ? 'text-ground-ink' : 'text-ground-soft hover:text-ground-ink',
        )
      }
    >
      {({ isActive }) => (
        <>
          {children}
          {isActive && !mobile && (
            <motion.span
              layoutId={indicator}
              className="absolute inset-x-3 -bottom-0.5 h-[3px] rounded-full bg-accent"
              transition={{ type: 'spring', bounce: 0.2, visualDuration: 0.28 }}
            />
          )}
          {isActive && mobile && (
            <span className="ml-auto h-2 w-2 rounded-full bg-accent" aria-hidden />
          )}
        </>
      )}
    </NavLink>
  );
}

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggle}
      className="grid size-11 place-items-center rounded-md text-ground-soft transition-colors hover:bg-ground-alt hover:text-ground-ink"
      aria-label={dark ? 'Use light theme' : 'Use dark theme'}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ rotate: -60, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          exit={{ rotate: 60, opacity: 0 }}
          transition={{ duration: 0.16 }}
        >
          {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [openOn, setOpenOn] = useState(null);
  const open = openOn === location.pathname;

  const signOut = () => {
    setOpenOn(null);
    logout();
    void navigate('/');
  };

  const links = (indicator, mobile = false) => (
    <>
      <NavItem indicator={indicator} mobile={mobile} to="/browse">
        Find food
      </NavItem>
      <NavItem indicator={indicator} mobile={mobile} to="/impact">
        Impact
      </NavItem>
      {user && (
        <NavItem indicator={indicator} mobile={mobile} to="/dashboard">
          {user.role === 'donor' ? 'My listings' : 'My pickups'}
        </NavItem>
      )}
    </>
  );

  return (
    <header className="band sticky top-0 z-40 border-b border-ground-line bg-ground">
      <Container className="flex h-16 items-center gap-3">
        <Link to="/" className="mr-3 flex items-center gap-2.5 rounded-md py-1" aria-label="MealBridge home">
          <Logo className="size-8" />
          <span className="display text-[1.3rem] tracking-tight text-ground-ink">MealBridge</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links('nav-underline')}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              {user.role === 'donor' && (
                <Button to="/listings/new" variant="accent" size="sm">
                  <Plus className="size-4" aria-hidden />
                  Post food
                </Button>
              )}
              <Button variant="pass-ghost" size="sm" onClick={signOut}>
                <LogOut className="size-4" aria-hidden />
                Sign out
              </Button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Button to="/login" variant="pass-ghost" size="sm">
                Sign in
              </Button>
              <Button to="/register" variant="accent" size="sm">
                Sign up
              </Button>
            </div>
          )}
          <button
            type="button"
            className="grid size-11 place-items-center rounded-md text-ground-ink hover:bg-ground-alt md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpenOn(open ? null : location.pathname)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </Container>

      <AnimatePresence initial={false}>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Main"
            className="overflow-hidden border-t border-ground-line bg-ground-deep md:hidden"
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ type: 'spring', bounce: 0, visualDuration: 0.24 }}
          >
            <Container className="flex flex-col gap-1 py-4">
              {links('nav-underline-mobile', true)}
              <div className="mt-3 flex flex-col gap-2.5 border-t border-ground-line pt-4">
                {user ? (
                  <>
                    {user.role === 'donor' && (
                      <Button to="/listings/new" variant="accent" size="lg">
                        Post food
                      </Button>
                    )}
                    <Button variant="pass-secondary" size="lg" onClick={signOut}>
                      Sign out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button to="/register" variant="accent" size="lg">
                      Sign up
                    </Button>
                    <Button to="/login" variant="pass-secondary" size="lg">
                      Sign in
                    </Button>
                  </>
                )}
              </div>
            </Container>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function Footer() {
  return (
    <footer className="band border-t border-ground-line bg-ground-deep">
      <Container className="flex flex-col gap-8 py-12 text-sm text-ground-soft sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-md">
          <Link to="/" className="mb-3 inline-flex items-center gap-2 text-ground-ink">
            <Logo className="size-6" />
            <span className="display text-xl">MealBridge</span>
          </Link>
          <p className="leading-relaxed">
            Built by Pushpam Raj Satyarthi for the Web Application Framework course.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-3" aria-label="Footer">
          <Link className="font-medium text-ground-ink underline-offset-4 hover:text-accent hover:underline" to="/browse">
            Find food
          </Link>
          <Link className="font-medium text-ground-ink underline-offset-4 hover:text-accent hover:underline" to="/impact">
            Impact
          </Link>
          <Link
            className="font-medium text-ground-ink underline-offset-4 hover:text-accent hover:underline"
            to="/register?role=donor"
          >
            Post food
          </Link>
          <a
            className="font-medium text-ground-ink underline-offset-4 hover:text-accent hover:underline"
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
          >
            Source on GitHub
          </a>
        </nav>
      </Container>
    </footer>
  );
}

// The back rail fills whatever a short page leaves empty, below everything that is read or tapped.
function QuietRail() {
  const now = useNow();
  const { data } = useAsync(() => api.listings({ limit: 20 }), []);
  return <BackRail listings={data?.items ?? []} now={now} className="mt-auto h-48 pt-8 opacity-80" />;
}

export function Layout() {
  const { pathname } = useLocation();
  const main = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (first.current) {
      first.current = false;
      return;
    }
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="isolate flex min-h-dvh flex-col bg-ground text-ground-ink">
      <link rel="canonical" href={`https://mealbridge-app.vercel.app${pathname}`} />
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-accent px-4 py-2 font-semibold text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" ref={main} tabIndex={-1} className="relative flex flex-1 flex-col outline-none">
        {pathname !== '/' && <Streets quiet className="-z-10" />}
        <Outlet />
        {pathname !== '/' && <QuietRail />}
      </main>
      <HandoverMoment />
      <Footer />
    </div>
  );
}
