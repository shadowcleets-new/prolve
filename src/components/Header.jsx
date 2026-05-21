'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Zap } from 'lucide-react';

export default function Header() {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Overview' },
    { href: '/submit', label: 'Report Defect' },
    { href: '/feed', label: 'Signal Feed' },
  ];

  return (
    <header className="fixed top-0 z-50 w-full border-b border-border/45 bg-background/95 backdrop-blur-sm">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 transition-all hover:opacity-90">
          <Zap className="w-5 h-5 text-foreground fill-foreground" />
          <div className="flex flex-col -space-y-0.5">
            <span className="text-lg font-bold tracking-tight text-foreground">PROLVE</span>
            <span className="text-[9px] font-medium tracking-wider text-muted-foreground uppercase">Signal Network</span>
          </div>
        </Link>

        <nav aria-label="Global navigation" className="hidden md:flex items-center gap-6">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={cn(
                "text-sm font-medium transition-colors",
                pathname === item.href 
                  ? "text-foreground font-semibold" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Button asChild variant="default" size="sm" className="hidden sm:inline-flex font-medium text-xs rounded shadow-none">
            <Link href="/submit">New Defect Signal</Link>
          </Button>
          <Button asChild variant="outline" size="icon" className="sm:hidden flex rounded">
            <Link href="/submit" aria-label="New Defect Signal">
              <Zap className="w-4 h-4 text-foreground" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
