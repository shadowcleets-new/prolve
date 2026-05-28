'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * ThemeToggle — renders a sun/moon button.
 * On click, a circular clip-path "ripple" expands outward from the
 * button's center, revealing the new theme under the growing circle.
 * Every element the circle sweeps through visually transitions mid-state
 * (half-old, half-new) before the overlay is removed and the real theme
 * class is already applied.
 *
 * @param {string} className
 * @param {'default'|'outline'|'ghost'} variant
 */
export default function ThemeToggle({ className, variant = 'ghost' }) {
  const [theme, setTheme] = useState('light');
  const [mounted, setMounted] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [ripple, setRipple] = useState(null); // { x, y, nextTheme }
  const buttonRef = useRef(null);
  const overlayRef = useRef(null);

  useEffect(() => {
    setMounted(true);
    const saved =
      localStorage.getItem('theme') ||
      (document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    setTheme(saved);
  }, []);

  const toggle = useCallback(() => {
    if (isAnimating || !buttonRef.current) return;

    const nextTheme = theme === 'dark' ? 'light' : 'dark';

    // Capture toggle button center in viewport coords
    const rect = buttonRef.current.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    setIsAnimating(true);
    setRipple({ x, y, nextTheme });
  }, [theme, isAnimating]);

  // Once the overlay is in the DOM, kick off the animation
  useEffect(() => {
    if (!ripple || !overlayRef.current) return;

    const overlay = overlayRef.current;
    const { x, y, nextTheme } = ripple;

    // Max radius: distance from (x,y) to the farthest corner of the viewport
    const maxR = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    // Start collapsed
    overlay.style.clipPath = `circle(0px at ${x}px ${y}px)`;
    overlay.style.transition = 'none';

    // Force reflow so the browser registers the start state
    void overlay.offsetWidth;

    // Expand the circle — 680 ms with a custom cubic ease
    overlay.style.transition = `clip-path 680ms cubic-bezier(0.22, 1, 0.36, 1)`;
    overlay.style.clipPath = `circle(${maxR}px at ${x}px ${y}px)`;

    // Midpoint (~340 ms): apply the real theme class so real elements
    // start switching underneath the still-expanding overlay
    const midTimer = setTimeout(() => {
      setTheme(nextTheme);
      localStorage.setItem('theme', nextTheme);
      document.documentElement.classList.toggle('dark', nextTheme === 'dark');
    }, 340);

    // After animation completes: tear down overlay
    const endTimer = setTimeout(() => {
      setRipple(null);
      setIsAnimating(false);
    }, 720);

    return () => {
      clearTimeout(midTimer);
      clearTimeout(endTimer);
    };
  }, [ripple]);

  // Avoid hydration mismatch — render invisible placeholder until mounted
  if (!mounted) {
    return (
      <Button
        variant={variant}
        size="icon"
        className={cn('rounded-lg h-9 w-9 opacity-0 pointer-events-none', className)}
        aria-hidden="true"
      >
        <Moon className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <>
      {/* Full-screen overlay: carries the NEW theme so the revealed
          region looks exactly like the destination theme */}
      {ripple && (
        <div
          ref={overlayRef}
          aria-hidden="true"
          className={cn(
            'theme-ripple-overlay',
            ripple.nextTheme === 'dark' ? 'dark' : ''
          )}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9998,
            pointerEvents: 'none',
            // Background matches destination theme
            backgroundColor: ripple.nextTheme === 'dark'
              ? 'oklch(0.12 0.008 40)'    // --background dark
              : 'oklch(0.978 0.004 75)',   // --background light
          }}
        />
      )}

      <Button
        ref={buttonRef}
        variant={variant}
        size="icon"
        onClick={toggle}
        disabled={isAnimating}
        className={cn(
          'rounded-lg h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-muted/50',
          'border border-transparent transition-all duration-200 active:scale-90',
          'relative z-[9999]', // stay above overlay so user can see the button itself transition
          className
        )}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        <div
          className={cn(
            'transition-transform duration-500',
            isAnimating && 'animate-spring-pop [transform:rotate(360deg)]'
          )}
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-primary" />
          ) : (
            <Moon className="h-4 w-4 text-primary" />
          )}
        </div>
      </Button>
    </>
  );
}
