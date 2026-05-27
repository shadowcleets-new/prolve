'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function SecurityGuard({ restrictCapture = true }) {
  const pathname = usePathname();

  useEffect(() => {
    const isSecureRoute = pathname?.startsWith('/mira') || pathname?.startsWith('/dashboard') || pathname?.startsWith('/admin');
    if (!isSecureRoute) {
      if (typeof document !== 'undefined') {
        document.body.classList.remove('anti-screenshot-active');
      }
      return;
    }

    if (process.env.NODE_ENV === 'development') {
      return;
    }

    // Prevent right click
    const handleContextMenu = (e) => {
      e.preventDefault();
    };

    // Prevent copy, cut, paste
    const handleCopyCutPaste = (e) => {
      e.preventDefault();
    };

    // Prevent keyboard shortcuts
    const handleKeyDown = (e) => {
      // Ctrl+S / Cmd+S (Save)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
      }
      // Ctrl+P / Cmd+P (Print)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
      }
      // Ctrl+U / Cmd+Option+U (View Source)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'u') {
        e.preventDefault();
      }
      // Ctrl+Shift+I / Cmd+Option+I (DevTools)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'i') {
        e.preventDefault();
      }
      // Ctrl+Shift+J / Cmd+Option+J (DevTools Console)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'j') {
        e.preventDefault();
      }
      // Ctrl+Shift+C / Cmd+Option+C (DevTools Inspect)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
      }
      // F12 (DevTools)
      if (e.key === 'F12') {
        e.preventDefault();
      }
    };

    // Prevent drag and drop
    const handleDragStart = (e) => {
      e.preventDefault();
    };

    // DevTools detection loop (debugger trap) - only in production
    const devToolsTrap = process.env.NODE_ENV !== 'development' ? setInterval(() => {
      const before = new Date().getTime();
      // eslint-disable-next-line no-debugger
      debugger;
      const after = new Date().getTime();
      if (after - before > 100) {
        // DevTools is likely open and paused on the debugger
        document.body.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100vh;background:#000;color:#fff;font-family:sans-serif;">Security Violation Detected. Access Denied.</div>';
      }
    }, 1000) : null;

    // Add general listeners
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleCopyCutPaste);
    document.addEventListener('cut', handleCopyCutPaste);
    document.addEventListener('paste', handleCopyCutPaste);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('dragstart', handleDragStart);

    // Obscure screen on blur / PrintScreen handling
    let handleBlur, handleFocus, handleKeyUpCapture;

    if (restrictCapture) {
      handleBlur = () => {
        document.body.classList.add('anti-screenshot-active');
      };
      
      handleFocus = () => {
        document.body.classList.remove('anti-screenshot-active');
      };

      handleKeyUpCapture = (e) => {
        if (e.key === 'PrintScreen') {
          navigator.clipboard.writeText(''); // Attempt to clear clipboard
        }
      };

      window.addEventListener('blur', handleBlur);
      window.addEventListener('focus', handleFocus);
      window.addEventListener('keyup', handleKeyUpCapture);
    }

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleCopyCutPaste);
      document.removeEventListener('cut', handleCopyCutPaste);
      document.removeEventListener('paste', handleCopyCutPaste);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('dragstart', handleDragStart);
      clearInterval(devToolsTrap);

      if (restrictCapture) {
        window.removeEventListener('blur', handleBlur);
        window.removeEventListener('focus', handleFocus);
        window.removeEventListener('keyup', handleKeyUpCapture);
        document.body.classList.remove('anti-screenshot-active');
      }
    };
  }, [restrictCapture, pathname]);

  return null;
}
