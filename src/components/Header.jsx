'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Zap } from 'lucide-react';

export default function Header() {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/submit', label: 'Report' },
    { href: '/feed', label: 'Feed' },
  ];

  return (
    <header className="fixed top-0 z-50 w-full border-b border-border/20 bg-background/80 backdrop-blur-xl">
      <div className="container flex h-20 items-center justify-between">
        <Link href="/" className="flex items-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98]">
          <div className="p-2 bg-foreground rounded-xl shadow-xl">
            <Zap className="w-5 h-5 text-background fill-background" />
          </div>
          <div className="flex flex-col -space-y-1">
            <span className="text-2xl font-black tracking-tighter text-foreground uppercase italic leading-none">Prolve</span>
            <span className="text-[8px] font-black tracking-[0.3em] text-primary uppercase leading-none ml-0.5 italic">Intelligence</span>
          </div>
        </Link>

        <nav aria-label="Global navigation" className="hidden md:flex items-center gap-2 px-1.5 py-1.5 bg-muted/30 border border-border/30 rounded-2xl backdrop-blur-md">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={cn(
                "px-5 py-2 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all duration-300 italic",
                pathname === item.href 
                  ? "bg-foreground text-background shadow-lg shadow-foreground/10" 
                  : "text-muted-foreground/70 hover:text-foreground hover:bg-background/50"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Button asChild className="hidden sm:flex h-11 px-6 font-black text-[10px] uppercase tracking-[0.2em] rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all italic bg-primary">
            <Link href="/submit">Establish Signal</Link>
          </Button>
          <Button asChild variant="outline" className="sm:hidden flex h-10 w-10 p-0 rounded-xl border-border/50 bg-background/50 backdrop-blur-md">
            <Link href="/submit" aria-label="Establish Signal">
              <Zap className="w-4 h-4 fill-primary text-primary" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
