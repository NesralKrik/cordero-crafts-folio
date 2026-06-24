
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

const SHOWCASE_SECTIONS = ['home', 'about', 'experience', 'services', 'projects', 'resume', 'contact'];
const SHOWCASE_PAUSE_MS = 3500;

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Showcase mode state
  const [showcaseActive, setShowcaseActive] = useState(false);
  const [showcasePaused, setShowcasePaused] = useState(false);
  const showcaseIndexRef = useRef(0);
  const timerRef = useRef<number | null>(null);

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

  const clearShowcaseTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const scheduleNext = useCallback(() => {
    clearShowcaseTimer();
    timerRef.current = window.setTimeout(() => {
      const next = showcaseIndexRef.current + 1;
      if (next >= SHOWCASE_SECTIONS.length) {
        stopShowcase();
        return;
      }
      showcaseIndexRef.current = next;
      const el = document.getElementById(SHOWCASE_SECTIONS[next]);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      scheduleNext();
    }, SHOWCASE_PAUSE_MS);
  }, []);

  const startShowcase = () => {
    setShowcaseActive(true);
    setShowcasePaused(false);
    showcaseIndexRef.current = 0;
    const el = document.getElementById(SHOWCASE_SECTIONS[0]);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
    scheduleNext();
  };

  const pauseShowcase = () => {
    setShowcasePaused(true);
    clearShowcaseTimer();
  };

  const resumeShowcase = () => {
    setShowcasePaused(false);
    scheduleNext();
  };

  const stopShowcase = () => {
    clearShowcaseTimer();
    setShowcaseActive(false);
    setShowcasePaused(false);
    showcaseIndexRef.current = 0;
  };

  useEffect(() => () => clearShowcaseTimer(), []);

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
