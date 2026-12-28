import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useAnviraSession } from '@/integrations/anvira/useAnviraSession';
import BrandMark from './system/BrandMark';
import NorthStarMark from './northstar/NorthStarMark';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { type ProductId, latestRelease } from '@/data/releases';
import { useLiveReleases } from '@/data/liveReleases';
import iconAnvira from '@/assets/anvira/icon-anvira.svg';
import iconAnviraNotes from '@/assets/anvira-notes/icon-anvira-notes.webp';

const downloadApps: { id: ProductId; name: string; to: string; icon: string; tagline: string; mobile?: boolean }[] = [
  { id: 'anvira-notes', name: 'Anvira Notes', to: '/anvira-notes#download', icon: iconAnviraNotes, tagline: 'notes & study' },
  { id: 'anvira', name: 'Anvira', to: '/anvira#download', icon: iconAnvira, tagline: 'AI coding agent' },
  {
    id: 'anvira-notes-ios',
    name: 'Anvira Notes for iPhone & iPad',
    to: '/anvira-notes/mobile',
    icon: iconAnviraNotes,
    tagline: 'web app or .ipa',
    mobile: true,
  },
  {
    id: 'anvira-notes-android',
    name: 'Anvira Notes for Android',
    to: '/anvira-notes/mobile#android',
    icon: iconAnviraNotes,
    tagline: 'signed .apk',
    mobile: true,
  },
];

type NavLink = { to: string; label: string };

const navLinks: NavLink[] = [
  { to: '/stack', label: 'Stack' },
  { to: '/archive', label: 'Research' },
  { to: '/docs', label: 'Docs' },
  { to: '/about', label: 'About' },
];

/** `light`: the page behind it is light whatever its address, such as the not-found page for a mistyped /north-star link. */
const Navbar = ({ light = false }: { light?: boolean }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // A page can mark a dark section (data-nav-dark, e.g. the night-sky hero of /anvira-notes/mobile): while it is
  // under the bar, the bar is drawn for a dark background.
  const location = useLocation();
  const onAnvira = location.pathname === '/anvira';
  const [overDark, setOverDark] = useState(onAnvira);
  // Accounts are Anvira accounts (the same sign-in as the apps).
  const { session } = useAnviraSession();
  const accountName = (session?.user.user_metadata?.full_name as string | undefined) || session?.user.email || '';
  const accountInitial = accountName.trim().charAt(0).toUpperCase() || '·';
  const onAccount = location.pathname.startsWith('/account');
  const onNorthStar = /^\/north-star(\/|$)/.test(location.pathname);
  const isDarkRoute = (onNorthStar && !light) || overDark;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
      const dark = document.querySelector('[data-nav-dark]');
      setOverDark(!!dark && dark.getBoundingClientRect().bottom > 68);
    };
    handleScroll();
    // a page's chunk may arrive a moment after the route changes
    const late = window.setTimeout(handleScroll, 400);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.clearTimeout(late);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [location.pathname]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const linkClass = (active: boolean) => {
    if (isDarkRoute) {
      return `text-[13px] font-medium tracking-[0.01em] transition-colors duration-200 ${
        active ? 'text-white' : `${onAnvira ? 'text-white/80' : 'text-white/55'} hover:text-white`
      }`;
    }
    return `text-[13px] font-medium tracking-[0.01em] transition-colors duration-200 ${
      active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
    }`;
  };

  useLiveReleases();
  const desktopApps = downloadApps.filter((app) => !app.mobile);
  const mobileApps = downloadApps.filter((app) => app.mobile);
  const appItem = (app: (typeof downloadApps)[number]) => (
    <DropdownMenuItem key={app.id} asChild className="rounded-xl p-2.5 cursor-pointer">
      <Link to={app.to} className="flex items-center gap-3">
        <img src={app.icon} alt="" width={36} height={36} className="h-9 w-9 rounded-[10px]" />
        <span className="flex flex-col">
          <span className="text-[14px] font-semibold text-foreground">{app.name}</span>
          <span className="text-[12px] text-muted-foreground">
            Version {latestRelease(app.id).version} · {app.tagline}
          </span>
        </span>
      </Link>
    </DropdownMenuItem>
  );

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:z-[60] focus:top-3 focus:left-3 focus:px-3 focus:py-2 focus:rounded-full focus:bg-foreground focus:text-background focus:shadow-lg"
      >
        Skip to content
      </a>

      <motion.nav
        initial={{ y: -12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          isDarkRoute
            ? scrolled
              ? `${onAnvira ? 'bg-[#3646ee]/90' : 'bg-[#07070a]/90'} backdrop-blur-md border-b border-white/10`
              : `${onAnvira ? '' : 'bg-gradient-to-b from-black/50 to-transparent'} border-b border-transparent`
            : scrolled
              ? 'bg-background/95 backdrop-blur-sm border-b border-border/80'
              : 'bg-background/80'
        }`}
        aria-label="Primary"
      >
        {/* North Star sits on the exact centre line: the two sides are equal columns, whatever is in them. */}
        <div className="max-container h-[4.25rem] grid grid-cols-[1fr_auto] lg:grid-cols-[1fr_auto_1fr] items-center gap-x-5 xl:gap-x-6 whitespace-nowrap">
          <div className="flex items-center justify-between gap-3.5">
            <Link
              to="/"
              className={`flex items-center shrink-0 ${isDarkRoute ? 'text-white' : 'text-foreground'}`}
              aria-label="\ocalhousellm home"
            >
              <BrandMark />
            </Link>
            <div className="hidden lg:flex items-center gap-3.5 xl:gap-6">
              {navLinks.map((link) => (
                <Link key={link.to} to={link.to} className={linkClass(location.pathname.startsWith(link.to))}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <Link
            to="/north-star"
            className={`${linkClass(onNorthStar && !light)} hidden lg:inline-flex items-center gap-1.5`}
          >
            <NorthStarMark small className="h-3.5 w-3.5" />
            North Star
          </Link>

          <div className="flex items-center justify-end lg:justify-between gap-3 xl:gap-5">
          <div className="hidden lg:flex items-center gap-3.5 xl:gap-6">
            <Link to="/anvira" className={linkClass(location.pathname === '/anvira')}>
              Anvira
            </Link>
            <Link to="/anvira-notes" className={linkClass(location.pathname === '/anvira-notes')}>
              Anvira Notes
            </Link>
            <Link
              to="/anvira-notes/mobile"
              className={`${linkClass(location.pathname === '/anvira-notes/mobile')} hidden xl:inline-flex items-center gap-1.5`}
            >
              iPhone &amp; iPad
              <span
                className={`rounded-full px-1.5 py-px text-[10px] font-bold uppercase tracking-[0.08em] ${
                  isDarkRoute ? 'bg-white/15 text-white' : 'bg-[#efeaff] text-[#6a4cf0]'
                }`}
              >
                New
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <>
                {session ? (
                  <Link
                    to="/account/profile"
                    className={`${linkClass(onAccount)} inline-flex items-center gap-2`}
                    title={accountName}
                  >
                    <span
                      aria-hidden="true"
                      className={`grid h-7 w-7 place-items-center rounded-full text-[12px] font-semibold ${
                        isDarkRoute ? 'bg-white/15 text-white' : 'bg-foreground/10 text-foreground'
                      }`}
                    >
                      {accountInitial}
                    </span>
                    Account
                  </Link>
                ) : (
                  <Link to="/account/signin" className={linkClass(onAccount)}>
                    Sign in
                  </Link>
                )}
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <Button
                      className={`h-10 rounded-full pl-5 pr-4 text-[13px] font-medium gap-1 ${
                        isDarkRoute
                          ? 'bg-white text-black hover:bg-white/90'
                          : 'bg-foreground text-background hover:bg-foreground/90'
                      }`}
                    >
                      Download
                      <ChevronDown className="w-4 h-4 opacity-70" aria-hidden />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" sideOffset={10} className="w-[19rem] rounded-2xl p-2">
                    <DropdownMenuLabel className="px-2.5 pt-1.5 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      Free for Windows 10 &amp; 11
                    </DropdownMenuLabel>
                    {desktopApps.map((app) => appItem(app))}
                    <DropdownMenuSeparator className="my-1.5" />
                    <DropdownMenuLabel className="px-2.5 pt-1.5 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      On your phone &amp; tablet
                    </DropdownMenuLabel>
                    {mobileApps.map((app) => appItem(app))}
                    <DropdownMenuSeparator className="my-1.5" />
                    <DropdownMenuItem asChild className="rounded-xl px-2.5 py-2 cursor-pointer text-[13px]">
                      <Link to="/releases">Release notes for every version</Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
            </>
          </div>

          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen((v) => !v)}
              className={`p-2 rounded-full transition-colors ${
                isDarkRoute ? 'text-white hover:bg-white/10' : 'text-foreground hover:bg-foreground/5'
              }`}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
            >
              {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
          </div>
        </div>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:hidden bg-background text-foreground border-b border-border max-h-[calc(100dvh-4.25rem)] overflow-y-auto"
            >
              <div className="max-container py-4 flex flex-col gap-1">
                {[
                  ...navLinks,
                  { to: '/north-star', label: 'North Star' },
                  { to: '/anvira', label: 'Anvira' },
                  { to: '/anvira-notes', label: 'Anvira Notes' },
                  { to: '/anvira-notes/mobile', label: 'iPhone & iPad' },
                  { to: '/releases', label: 'Release notes' },
                ].map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="px-3 py-2.5 text-sm rounded-lg hover:bg-foreground/5"
                  >
                    {link.label}
                  </Link>
                ))}

                <div className="mt-3 flex flex-col gap-2">
                    <Link to={session ? '/account/profile' : '/account/signin'}>
                      <Button variant="outline" className="w-full rounded-full">
                        {session ? 'Your account' : 'Sign in'}
                      </Button>
                    </Link>
                    <Link to="/anvira-notes#download">
                      <Button className="w-full rounded-full bg-foreground text-background hover:bg-foreground/90">
                        Download Anvira Notes
                      </Button>
                    </Link>
                    <Link to="/anvira-notes/mobile#get">
                      <Button variant="outline" className="w-full rounded-full">
                        Get it on iPhone &amp; iPad
                      </Button>
                    </Link>
                    <Link to="/anvira-notes/mobile#android">
                      <Button variant="outline" className="w-full rounded-full">
                        Download for Android
                      </Button>
                    </Link>
                    <Link to="/anvira#download">
                      <Button variant="outline" className="w-full rounded-full">
                        Download Anvira
                      </Button>
                    </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </>
  );
};

export default Navbar;
