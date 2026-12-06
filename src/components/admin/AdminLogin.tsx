import { useState } from "react";
import { ArrowLeft, Eye, EyeOff, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { verifyAdminPin } from "@/lib/cmsStore";
import { isSupabaseConfigured } from "@/lib/supabase";
import brandMark from "@/assets/brand-mark.png";

interface AdminLoginProps {
  onSuccess: () => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError("Please enter your staff passcode.");
      return;
    }

    setChecking(true);
    setError("");
    try {
      const ok = await verifyAdminPin(pin);
      if (ok) {
        onSuccess();
      } else {
        setError("Incorrect passcode. Please try again.");
      }
    } catch {
      setError("Unable to verify passcode right now.");
    } finally {
      setChecking(false);
    }
  };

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
              Enter your shop PIN to update portfolio, clients, reviews, services, and contact details.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="admin-pin">Staff Passcode (PIN)</Label>
                <div className="relative">
                  <Input
                    id="admin-pin"
                    name="pin"
                    type={showPin ? "text" : "password"}
                    inputMode="numeric"
                    autoComplete="current-password"
                    autoFocus
                    placeholder="Enter PIN"
                    value={pin}
                    onChange={(e) => {
                      setPin(e.target.value);
                      if (error) setError("");
                    }}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "pin-error" : "pin-hint"}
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
                  <p id="pin-error" role="alert" className="text-xs font-medium text-destructive">
                    {error}
                  </p>
                ) : (
                  <p id="pin-hint" className="text-xs text-muted-foreground">
                    Default PIN: <span className="font-mono font-semibold text-foreground">1717</span> (changeable in Settings)
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={checking}
                className="w-full h-11 bg-primary text-primary-foreground hover:bg-primary/90 shadow-lux-sm lux-btn-pop"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>{checking ? "Verifying..." : "Unlock Dashboard"}</span>
              </Button>
            </form>

            <div className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground text-center">
              Database Mode:{" "}
              <span className="font-medium text-foreground">
                {isSupabaseConfigured ? "Supabase Cloud Connected" : "Local Browser Mode"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
