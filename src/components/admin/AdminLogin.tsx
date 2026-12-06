import { useState } from "react";
import { ArrowLeft, Copy, Eye, EyeOff, Lock, LogOut, Mail, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  sendAdminMagicLink,
  signInAdminWithGoogle,
  signInAdminWithPassword,
  signOutAdmin,
  verifyLocalPin,
  type AdminAuthCheckResult,
} from "@/lib/cmsStore";
import { isSupabaseConfigured } from "@/lib/supabase";
import brandMark from "@/assets/brand-mark.png";

interface AdminLoginProps {
  authState: AdminAuthCheckResult;
  checkingAuth: boolean;
  onLocalUnlock: () => void;
  onSignedIn: () => Promise<void>;
}

export function AdminLogin({
  authState,
  checkingAuth,
  onLocalUnlock,
  onSignedIn,
}: AdminLoginProps) {
  const [email, setEmail] = useState("jayganeshadvertising1717@gmail.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleGoogleOAuth = async () => {
    setBusy(true);
    setError("");
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not start Google sign-in.";
      setError(msg);
      setBusy(false);
    }
  };

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter both email and password.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await signInAdminWithPassword(email, password);
      await onSignedIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid email or password.");
    } finally {
      setBusy(false);
    }
  };

  const handleMagicLink = async () => {
    if (!email.trim()) {
      setError("Enter your admin email address first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await sendAdminMagicLink(email);
      toast.success(`Login link sent to ${email.trim()}. Check your inbox.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send login link.");
    } finally {
      setBusy(false);
    }
  };

  const handleLocalPinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError("Please enter your local passcode.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const ok = await verifyLocalPin(pin.trim());
      if (ok) onLocalUnlock();
      else setError("Incorrect passcode.");
    } finally {
      setBusy(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-dvh bg-muted/40 flex items-center justify-center p-4">
        <p className="text-sm text-muted-foreground">Verifying admin session...</p>
      </div>
    );
  }

  if (isSupabaseConfigured && authState.status === "unauthorized") {
    const sqlFix = `insert into public.admin_users (email, role) values ('${(authState.email ?? "").toLowerCase()}', 'admin') on conflict (email) do nothing;`;
    return (
      <div className="min-h-dvh bg-muted/40 flex flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md border-border bg-background shadow-lux-md">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto h-12 w-12 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center">
              <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            </div>
            <CardTitle className="text-xl">Account Not Authorized</CardTitle>
            <CardDescription>
              Signed in as <strong className="text-foreground">{authState.email}</strong>, which is not listed in{" "}
              <code>public.admin_users</code>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-border bg-muted/40 p-3 space-y-2">
              <p className="text-xs text-muted-foreground">
                Ask the Jay Ganesh admin to add this email in <strong>Admin → Site & Contact</strong>, or run in Supabase SQL Editor:
              </p>
              <code className="block text-[11px] font-mono text-foreground break-all bg-background p-2 rounded border border-border">
                {sqlFix}
              </code>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={() => {
                  navigator.clipboard.writeText(sqlFix);
                  toast.success("SQL copied.");
                }}
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy SQL</span>
              </Button>
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1 h-11"
                onClick={async () => {
                  await signOutAdmin();
                  await onSignedIn();
                }}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </Button>
              <Button type="button" className="flex-1 h-11 bg-primary text-primary-foreground" onClick={onSignedIn}>
                Retry Access
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-muted/40 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Website</span>
        </Link>

        <Card className="border-border bg-background shadow-lux-md">
          <CardHeader className="space-y-2 text-center pb-4">
            <div className="mx-auto h-12 w-12 rounded-xl border border-border bg-muted/40 p-2 flex items-center justify-center">
              <img src={brandMark} alt="Jay Ganesh Advertising" className="h-full w-full object-contain" />
            </div>
            <CardTitle className="text-xl font-bold">Jay Ganesh Admin</CardTitle>
            <CardDescription>
              {isSupabaseConfigured
                ? "Sign in with your authorized Google account or email to manage the website."
                : "Local preview mode: unlock with your local passcode."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {isSupabaseConfigured ? (
              <>
                <Button
                  type="button"
                  disabled={busy}
                  onClick={handleGoogleOAuth}
                  variant="outline"
                  className="w-full h-12 text-sm font-semibold shadow-lux-sm lux-btn-pop"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>Continue with Google (OAuth)</span>
                </Button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">Or email sign-in</span>
                  </div>
                </div>

                <form onSubmit={handlePasswordSignIn} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="admin-email">Authorized Email</Label>
                    <Input
                      id="admin-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError("");
                      }}
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="admin-pass">Password</Label>
                    <div className="relative">
                      <Input
                        id="admin-pass"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (error) setError("");
                        }}
                        placeholder="Enter password (or use Magic Link)"
                        className="h-11 pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-pressed={showPassword}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {error}
                    </p>
                  )}

                  <div className="grid gap-2 sm:grid-cols-2">
                    <Button
                      type="submit"
                      disabled={busy}
                      className="h-11 bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      <span>Sign In</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={busy}
                      onClick={handleMagicLink}
                      className="h-11"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Email Link</span>
                    </Button>
                  </div>
                </form>
              </>
            ) : (
              <form onSubmit={handleLocalPinSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="admin-pin">Local Passcode (PIN)</Label>
                  <div className="relative">
                    <Input
                      id="admin-pin"
                      name="pin"
                      type={showPin ? "text" : "password"}
                      inputMode="numeric"
                      autoComplete="current-password"
                      placeholder="Enter passcode"
                      value={pin}
                      onChange={(e) => {
                        setPin(e.target.value);
                        if (error) setError("");
                      }}
                      className="h-12 pr-12 text-base tracking-widest"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin((v) => !v)}
                      aria-pressed={showPin}
                      aria-label={showPin ? "Hide passcode" : "Show passcode"}
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                    >
                      {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {error ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {error}
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Default local passcode: <span className="font-mono font-semibold text-foreground">1717</span>
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={busy}
                  className="w-full h-11 bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>{busy ? "Verifying..." : "Unlock Dashboard"}</span>
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
