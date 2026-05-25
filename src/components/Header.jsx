'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sparkles, Sun, Moon } from 'lucide-react';

export default function Header() {
  const pathname = usePathname();
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 
      (document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    setTheme(savedTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const navItems = [
    { href: '/', label: 'Our Initiative' },
    { href: '/submit', label: 'Share Frustration' },
    { href: '/feed', label: 'Shared Voices Feed' },
  ];

  return (
    <header className="fixed top-0 z-50 w-full border-b border-border/45 bg-background/95 backdrop-blur-sm">
      <div className="max-w-5xl w-full mx-auto px-6 flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 transition-all hover:opacity-90">
          <Sparkles className="w-5 h-5 text-primary" />
          <div className="flex flex-col -space-y-0.5">
            <span className="text-lg font-bold tracking-tight text-foreground font-serif">PROLVE</span>
            <span className="text-[9px] font-medium tracking-wider text-muted-foreground uppercase">Clothing Feedback Initiative</span>
          </div>
        </Link>

        <nav aria-label="Global navigation" className="hidden md:flex items-center gap-8">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={cn(
                "text-sm font-medium transition-colors relative py-1",
                pathname === item.href 
                  ? "text-primary font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-primary" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="rounded-lg h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 h-4 text-primary" />
            ) : (
              <Moon className="h-4 h-4 text-primary" />
            )}
          </Button>

          <Button asChild variant="default" size="sm" className="hidden sm:inline-flex font-medium text-xs rounded-lg px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm border border-transparent">
            <Link href="/submit">Share Frustration</Link>
          </Button>
          <Button asChild variant="outline" size="icon" className="sm:hidden flex rounded-lg border-border">
            <Link href="/submit" aria-label="Share Frustration">
              <Sparkles className="w-4 h-4 text-primary" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
