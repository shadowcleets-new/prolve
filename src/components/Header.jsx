'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import styles from './Header.module.css';

export default function Header() {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/submit', label: 'Report' },
    { href: '/feed', label: 'Feed' },
    { href: '/dashboard', label: 'Dashboard' },
  ];

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={styles.logoIcon}>
            <rect width="24" height="24" rx="6" fill="var(--text-primary)" />
            <path d="M8 7h4.5c2 0 3.5 1.5 3.5 3.5S14.5 14 12.5 14H8V7z" stroke="var(--bg-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M8 14v4" stroke="var(--bg-primary)" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <span className={styles.logoText}>Prolve</span>
        </Link>

        <nav className={styles.nav}>
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navItem} ${pathname === item.href ? styles.active : ''}`}
            >
              <span className={styles.navLabel}>{item.label}</span>
            </Link>
          ))}
        </nav>

        <Link href="/submit" className={`btn btn-primary btn-sm ${styles.ctaBtn}`}>
          Share Problem
        </Link>
      </div>
    </header>
  );
}
