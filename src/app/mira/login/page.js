'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { Mail, Lock, LogIn, AlertCircle, ShieldCheck, Eye, EyeOff, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import ThemeToggle from '@/components/ThemeToggle';

function LoginContent() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  useEffect(() => {
    const errorParam = searchParams.get('error');
    const messageParam = searchParams.get('message');
    if (errorParam === 'auth_failed') {
      setError(messageParam || 'Authentication failed. Please check the credentials or connection.');
    }
  }, [searchParams]);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        router.push('/mira');
        router.refresh();
      }
    };
    checkUser();
  }, [supabase, router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      router.push('/mira');
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      // Use the env-configured site URL so the redirect always resolves to the
      // correct production domain — critical for Vercel where window.location.origin
      // might not match the URL registered in the Supabase Redirect URLs allowlist.
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
      const callbackUrl = `${siteUrl}/auth/callback?next=/mira`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: callbackUrl,
          queryParams: {
            access_type: 'online',
            prompt: 'select_account',
          },
        },
      });
      if (error) throw error;
    } catch (err) {
      if (err.message?.includes('provider is not enabled')) {
        setError('Google login is not yet configured. Please enable it in the Supabase Dashboard.');
      } else {
        setError(err.message);
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1 flex items-center justify-center p-6 relative overflow-hidden">
        {/* Floating Theme Toggle */}
        <div className="absolute top-6 right-6 z-50">
          <ThemeToggle variant="outline" className="bg-card border-border hover:bg-muted/50" />
        </div>

        {/* Subtle background decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px]" />
        </div>

        <div className="w-full max-w-[420px] animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex flex-col items-center mb-8 space-y-2">
            <div className="p-3 bg-foreground rounded-2xl shadow-2xl mb-2">
              <ShieldCheck className="w-8 h-8 text-background" />
            </div>
            <h1 className="text-3xl font-black tracking-tighter uppercase italic text-center">
              Prolve <span className="text-primary">Mira</span>
            </h1>
            <p className="text-muted-foreground text-sm font-medium tracking-tight">
              Manufacturing Intelligence Gateway
            </p>
          </div>

          <Card className="border-border/50 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] bg-card/80 backdrop-blur-xl">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-bold tracking-tight">Access Control</CardTitle>
              <CardDescription className="text-muted-foreground/70">
                Identify yourself to enter the command center.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="mira-email" className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">
                    Credential Identifier
                  </label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                      id="mira-email"
                      type="text"
                      placeholder="admin@prolve.com"
                      className="pl-10 pr-10 h-12 bg-background/50 border-border/50 focus:border-primary/50 focus:ring-primary/20 rounded-xl transition-all"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoFocus
                    />
                    {email && (
                      <button
                        type="button"
                        onClick={() => setEmail('')}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground rounded-lg transition-colors focus:outline-none"
                        aria-label="Clear identifier"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="mira-password" className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">
                    Security Cipher
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                      id="mira-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="pl-10 pr-10 h-12 bg-background/50 border-border/50 focus:border-primary/50 focus:ring-primary/20 rounded-xl transition-all"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground rounded-lg transition-colors focus:outline-none"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-3 p-4 text-sm rounded-xl bg-destructive/10 text-destructive border border-destructive/20 animate-in fade-in zoom-in duration-300">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <span className="font-medium">{error}</span>
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full h-12 text-sm font-black uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all active:scale-[0.98]" 
                  disabled={loading}
                >
                  {loading ? "Authenticating..." : "Establish Connection"}
                </Button>

                <div className="relative py-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border/50" />
                  </div>
                  <div className="relative flex justify-center text-[10px] uppercase tracking-[0.3em] font-black">
                    <span className="bg-card px-3 text-muted-foreground/50 italic">Secure Tunnel</span>
                  </div>
                </div>

                <Button 
                  type="button" 
                  variant="outline" 
                  className="w-full h-12 gap-3 border-border/50 hover:bg-muted/50 rounded-xl font-bold transition-all" 
                  onClick={handleGoogleLogin}
                  disabled={loading}
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="currentColor"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.91 20.52 7.65 23 12 23z" fill="currentColor" opacity="0.8"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="currentColor" opacity="0.6"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.73 1 4.09 3.48 2.38 7.07l3.66 2.84c.87-2.6 3.3-4.53 5.96-4.53z" fill="currentColor" opacity="0.4"/>
                  </svg>
                  Admin SSO
                </Button>
              </form>
            </CardContent>
            <CardFooter className="flex justify-center border-t border-border/30 pt-4">
              <p className="text-[10px] text-muted-foreground/50 font-bold uppercase tracking-widest text-center">
                Authorized Personnel Only
              </p>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px]" />
        </div>
        <div className="w-full max-w-[420px] flex flex-col items-center space-y-4 animate-pulse">
          <div className="p-3 bg-foreground rounded-2xl shadow-2xl mb-2">
            <ShieldCheck className="w-8 h-8 text-background" />
          </div>
          <p className="text-muted-foreground text-xs font-bold tracking-widest uppercase">
            Establishing secure gateway connection...
          </p>
        </div>
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}
