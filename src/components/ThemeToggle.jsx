'use client';
import { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * Shared theme toggle button. Reads/writes localStorage 'theme' key
 * and toggles the `dark` class on <html>. Renders a sun/moon icon.
 *
 * @param {string} className - Additional Tailwind classes for the Button
 * @param {'default'|'outline'|'ghost'} variant - shadcn button variant
 */
export default function ThemeToggle({ className, variant = 'ghost' }) {
  const [theme, setTheme] = useState('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('theme') ||
      (document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    setTheme(saved);
  }, []);

  const [isAnimating, setIsAnimating] = useState(false);

  const toggle = () => {
    setIsAnimating(true);
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('theme', next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    setTimeout(() => setIsAnimating(false), 450);
  };

  // Avoid hydration mismatch — render placeholder until mounted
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
      variant={variant}
      size="icon"
      onClick={toggle}
      className={cn(
        'rounded-lg h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent transition-all duration-200 active:scale-90',
        className
      )}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <div className={cn("transition-transform duration-500", isAnimating && "animate-spring-pop [transform:rotate(360deg)]")}>
        {theme === 'dark' ? (
          <Sun className="h-4 w-4 text-primary" />
        ) : (
          <Moon className="h-4 w-4 text-primary" />
        )}
      </div>
    </Button>
  );
}
