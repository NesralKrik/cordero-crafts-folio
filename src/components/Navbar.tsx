
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Menu, X, Play, Pause, Square } from 'lucide-react';
import ThemeToggle from './shared/ThemeToggle';
import MusicPlayer from './MusicPlayer';

const navItems = [
  { name: 'Home', href: '#home' },
  { name: 'About', href: '#about' },
  { name: 'Services', href: '#services' },
  { name: 'Projects', href: '#projects' },
  { name: 'Academics', href: '#resume' },
  { name: 'Contact', href: '#contact' },
];

const SHOWCASE_SCROLL_SPEED = 40; // pixels per second

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Showcase mode state
  const [showcaseActive, setShowcaseActive] = useState(false);
  const [showcasePaused, setShowcasePaused] = useState(false);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const accumRef = useRef(0);
  const activeRef = useRef(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      const sections = navItems.map(item => item.href.substring(1));
      const currentSection = sections.reduce((current, section) => {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 150 && rect.bottom >= 150) return section;
        }
        return current;
      }, 'home');
      setActiveSection(currentSection);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const cancelRaf = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTsRef.current = null;
    accumRef.current = 0;
  };

  const getScrollEl = (): HTMLElement => {
    return (document.scrollingElement as HTMLElement) || document.documentElement;
  };

  const tick = useCallback((ts: number) => {
    if (!activeRef.current || pausedRef.current) {
      rafRef.current = null;
      return;
    }
    if (lastTsRef.current == null) lastTsRef.current = ts;
    const dt = ts - lastTsRef.current;
    lastTsRef.current = ts;

    const el = getScrollEl();
    const maxScroll = (el.scrollHeight || document.documentElement.scrollHeight) - window.innerHeight;
    const currentTop = window.scrollY || el.scrollTop || 0;

    if (currentTop >= maxScroll - 1) {
      // Reached bottom — loop back to top using native smooth scroll
      window.scrollTo({ top: 0, behavior: 'smooth' });
      rafRef.current = null;
      setTimeout(() => {
        if (activeRef.current && !pausedRef.current) {
          lastTsRef.current = null;
          accumRef.current = 0;
          rafRef.current = requestAnimationFrame(tick);
        }
      }, 1000);
      return;
    }

    // Accumulate sub-pixel movement so mobile gets integer scroll deltas
    accumRef.current += (SHOWCASE_SCROLL_SPEED * dt) / 1000;
    const delta = Math.floor(accumRef.current);
    if (delta > 0) {
      accumRef.current -= delta;
      // Use native scrollBy on the window — works reliably on Android Chrome & iOS Safari
      window.scrollBy(0, delta);
    }
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const startShowcase = () => {
    activeRef.current = true;
    pausedRef.current = false;
    setShowcaseActive(true);
    setShowcasePaused(false);
    cancelRaf();
    rafRef.current = requestAnimationFrame(tick);
  };

  const pauseShowcase = () => {
    pausedRef.current = true;
    setShowcasePaused(true);
    cancelRaf();
  };

  const resumeShowcase = () => {
    pausedRef.current = false;
    setShowcasePaused(false);
    cancelRaf();
    rafRef.current = requestAnimationFrame(tick);
  };

  const stopShowcase = () => {
    activeRef.current = false;
    pausedRef.current = false;
    cancelRaf();
    setShowcaseActive(false);
    setShowcasePaused(false);
  };

  // Auto-pause on intentional interaction with specific elements
  useEffect(() => {
    if (!showcaseActive) return;

    const shouldPauseFor = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;

      // Request Service section (#services): text inputs, textareas, file inputs
      const inServices = target.closest('#services');
      if (inServices) {
        if (target.matches('textarea, input[type="file"]')) return true;
        if (target instanceof HTMLInputElement) {
          const t = (target.type || 'text').toLowerCase();
          if (['text', 'email', 'tel', 'url', 'search', 'number', 'password'].includes(t)) return true;
        }
      }

      // Let's Talk section (#contact): text inputs, textareas
      const inContact = target.closest('#contact');
      if (inContact) {
        if (target.matches('textarea')) return true;
        if (target instanceof HTMLInputElement) {
          const t = (target.type || 'text').toLowerCase();
          if (['text', 'email', 'tel', 'url', 'search'].includes(t)) return true;
        }
      }

      // Projects section: images, carousel/navigation controls, Live Demo / project links
      const inProjects = target.closest('#projects');
      if (inProjects) {
        if (target.closest('img')) return true;
        if (target.closest('a[href]:not([href^="#"])')) return true;
        const btn = target.closest('button');
        if (btn) {
          const label = (btn.getAttribute('aria-label') || btn.textContent || '').toLowerCase();
          if (
            label.includes('demo') ||
            label.includes('live') ||
            label.includes('next') ||
            label.includes('previous') ||
            label.includes('prev') ||
            label.includes('carousel') ||
            label.includes('image') ||
            label.includes('slide') ||
            label.includes('gallery')
          ) {
            return true;
          }
        }
        if (target.closest('[role="button"][aria-label*="image" i], [data-carousel], .embla__button')) {
          return true;
        }
      }

      return false;
    };

    const onFocusIn = (e: FocusEvent) => {
      if (shouldPauseFor(e.target)) pauseShowcase();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (shouldPauseFor(e.target)) pauseShowcase();
    };

    document.addEventListener('focusin', onFocusIn, true);
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      document.removeEventListener('focusin', onFocusIn, true);
      document.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, [showcaseActive]);

  useEffect(() => () => cancelRaf(), []);

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? 'bg-background/90 backdrop-blur-sm shadow-sm border-b border-border' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <a href="#home" className="text-2xl font-bold text-accent">
              KC
            </a>

            {/* Showcase Mode trigger */}
            {!showcaseActive ? (
              <button
                type="button"
                onClick={startShowcase}
                aria-label="Start Showcase Mode"
                className="group relative flex items-center h-8 pl-1.5 pr-2 rounded-full bg-accent/10 hover:bg-accent/15 text-accent transition-colors"
              >
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-accent text-accent-foreground">
                  <Play size={12} className="ml-0.5" fill="currentColor" />
                </span>
                <span className="ml-0 max-w-0 overflow-hidden whitespace-nowrap text-xs font-medium opacity-0 -translate-x-1 transition-all duration-300 ease-out group-hover:ml-2 group-hover:max-w-[140px] group-hover:opacity-100 group-hover:translate-x-0">
                  Showcase Mode
                </span>
              </button>
            ) : (
              <div className="flex items-center gap-1 h-8 pl-1.5 pr-1.5 rounded-full bg-accent/10 text-accent">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-accent text-accent-foreground animate-pulse">
                  <Play size={12} className="ml-0.5" fill="currentColor" />
                </span>
                <span className="text-xs font-medium ml-1 hidden sm:inline">Showcase</span>
                {showcasePaused ? (
                  <button
                    type="button"
                    onClick={resumeShowcase}
                    aria-label="Resume Showcase"
                    className="p-1 rounded-full hover:bg-accent/20"
                  >
                    <Play size={12} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={pauseShowcase}
                    aria-label="Pause Showcase"
                    className="p-1 rounded-full hover:bg-accent/20"
                  >
                    <Pause size={12} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={stopShowcase}
                  aria-label="Exit Showcase"
                  className="p-1 rounded-full hover:bg-accent/20"
                >
                  <Square size={12} />
                </button>
              </div>
            )}
          </div>
          
          {/* Desktop menu */}
          <div className="hidden md:flex items-center space-x-8">
            <div className="flex items-baseline space-x-8">
              {navItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className={`nav-link ${activeSection === item.href.substring(1) ? 'active-nav-link' : ''}`}
                >
                  {item.name}
                </a>
              ))}
            </div>
            
            <div className="flex items-center space-x-2">
              <MusicPlayer />
              <ThemeToggle />
            </div>
          </div>
          
          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-4">
            <MusicPlayer />
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-foreground hover:text-accent"
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-background/95 backdrop-blur-sm shadow-lg border-b border-border">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  activeSection === item.href.substring(1)
                    ? 'text-accent bg-secondary'
                    : 'hover:text-accent'
                }`}
              >
                {item.name}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
