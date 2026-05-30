'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * ThemeToggle — renders a sun/moon button.
 * On click, a circular clip-path reveal expands natively using the
 * browser's View Transition API, giving a butter-smooth transition
 * that avoids solid color overlays or flashes of unstyled content.
 *
 * @param {string} className
 * @param {'default'|'outline'|'ghost'} variant
 */
export default function ThemeToggle({ className, variant = 'ghost' }) {
  const [theme, setTheme] = useState('light');
  const [mounted, setMounted] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const buttonRef = useRef(null);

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

    // Fallback for browsers without View Transitions support
    if (!document.startViewTransition) {
      setTheme(nextTheme);
      localStorage.setItem('theme', nextTheme);
      document.documentElement.classList.toggle('dark', nextTheme === 'dark');
      return;
    }

    const rect = buttonRef.current.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    const right = window.innerWidth - x;
    const bottom = window.innerHeight - y;
    const maxRadius = Math.hypot(Math.max(x, right), Math.max(y, bottom));

    setIsAnimating(true);
    document.documentElement.classList.add('view-transitioning');

    const transition = document.startViewTransition(() => {
      setTheme(nextTheme);
      localStorage.setItem('theme', nextTheme);
      document.documentElement.classList.toggle('dark', nextTheme === 'dark');
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`
          ]
        },
        {
          duration: 850,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    }).catch((err) => {
      console.error('View transition ready error:', err);
    });

    transition.finished.then(() => {
      document.documentElement.classList.remove('view-transitioning');
      setIsAnimating(false);
    });
  }, [theme, isAnimating]);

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
    <Button
      ref={buttonRef}
      variant={variant}
      size="icon"
      onClick={toggle}
      disabled={isAnimating}
      className={cn(
        'rounded-lg h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-muted/50',
        'border border-transparent transition-all duration-200 active:scale-90',
        'relative z-[9999]', // stay above view transitions for continuous toggle visibility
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
  );
}
