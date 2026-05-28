'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

export default function Header() {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Our Initiative' },
    { href: '/submit', label: 'Share Frustration' },
    { href: '/feed', label: 'Shared Voices Feed' },
  ];

  return (
    <header className="fixed top-0 z-50 w-full border-b border-border/45 bg-background/95 backdrop-blur-sm">
      <div className="max-w-5xl w-full mx-auto px-6 flex h-16 items-center justify-between">
        <Link href="/" className="group flex items-center gap-2.5 transition-all hover:opacity-90">
          <Sparkles className="w-5 h-5 text-primary transition-transform duration-300 group-hover:rotate-[15deg] group-hover:scale-110" />
          <div className="flex flex-col -space-y-0.5">
            <span className="text-lg font-bold tracking-tight text-foreground font-serif">PROLVE</span>
            <span className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase hidden sm:inline-block">Clothing Feedback Initiative</span>
          </div>
        </Link>

        <nav aria-label="Global navigation" className="hidden md:flex items-center gap-8">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={cn(
                "text-sm font-medium transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-primary after:origin-left after:transition-transform after:duration-300",
                pathname === item.href 
                  ? "text-primary font-semibold after:scale-x-100" 
                  : "text-muted-foreground hover:text-foreground after:scale-x-0 hover:after:scale-x-100"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />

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
