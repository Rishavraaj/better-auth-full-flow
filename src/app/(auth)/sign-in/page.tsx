"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { GitBranch, Globe, Eye, EyeOff, Shield, Fingerprint } from "lucide-react";

type Tab = "password" | "magic" | "passkey";

export default function SignInPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError("");
    const { error } = await authClient.signIn.email(
      { email, password, callbackURL: "/dashboard" },
      {
        onSuccess(ctx) {
          if ((ctx.data as { twoFactorRedirect?: boolean })?.twoFactorRedirect) {
            router.push("/two-factor");
          } else {
            router.push("/dashboard");
          }
        },
      }
    );
    if (error) setError(error.message || "Sign in failed");
    setLoading(false);
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(""); setSuccess("");
    const { error } = await authClient.signIn.magicLink({ email, callbackURL: "/dashboard" });
    if (error) setError(error.message || "Failed");
    else setSuccess("Magic link sent! Check your email (or server logs in dev).");
    setLoading(false);
  };

  const handlePasskey = async () => {
    setLoading(true); setError("");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = await (authClient.signIn.passkey as any)();
    if (result?.error) setError(result.error?.message || "Passkey sign-in failed");
    setLoading(false);
  };

  const handleSocial = async (provider: "github" | "google") => {
    setSocialLoading(provider);
    await authClient.signIn.social({ provider, callbackURL: "/dashboard" });
    setSocialLoading(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl gradient-border mb-4">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold gradient-text">Welcome back</h1>
          <p className="text-zinc-500 text-sm mt-1">Sign in to your account</p>
        </div>

        <div className="glass rounded-2xl p-8">
          {error && <div className="mb-4"><Alert type="error" message={error} dismissible /></div>}
          {success && <div className="mb-4"><Alert type="success" message={success} /></div>}

          {/* Social */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <Button variant="secondary" onClick={() => handleSocial("github")} loading={socialLoading === "github"} className="w-full">
              <GitBranch className="h-4 w-4" /> GitHub
            </Button>
            <Button variant="secondary" onClick={() => handleSocial("google")} loading={socialLoading === "google"} className="w-full">
              <Globe className="h-4 w-4" /> Google
            </Button>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-800" /></div>
            <div className="relative flex justify-center text-xs text-zinc-500"><span className="bg-zinc-950 px-3">or</span></div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-zinc-900 rounded-lg mb-6">
            {(["password", "magic", "passkey"] as Tab[]).map((t) => (
              <button key={t} onClick={() => { setTab(t); setError(""); setSuccess(""); }}
                className={`flex-1 py-1.5 text-xs rounded-md transition-all ${tab === t ? "bg-violet-600 text-white" : "text-zinc-500 hover:text-zinc-300"}`}>
                {t === "password" ? "Password" : t === "magic" ? "Magic Link" : "Passkey"}
              </button>
            ))}
          </div>

          {tab === "password" && (
            <form onSubmit={handlePassword} className="space-y-4">
              <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <div className="relative">
                <Input label="Password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-8 text-zinc-500 hover:text-zinc-300">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="flex justify-end">
                <Link href="/forgot-password" className="text-xs text-violet-400 hover:text-violet-300">Forgot password?</Link>
              </div>
              <Button type="submit" loading={loading} className="w-full" size="lg">Sign In</Button>
            </form>
          )}

          {tab === "magic" && (
            <form onSubmit={handleMagicLink} className="space-y-4">
              <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <Button type="submit" loading={loading} className="w-full" size="lg">Send Magic Link</Button>
            </form>
          )}

          {tab === "passkey" && (
            <div className="space-y-4">
              <p className="text-sm text-zinc-500 text-center">Use your device biometrics or security key to sign in.</p>
              <Button onClick={handlePasskey} loading={loading} className="w-full" size="lg">
                <Fingerprint className="h-4 w-4" /> Sign in with Passkey
              </Button>
            </div>
          )}

          <p className="text-center text-sm text-zinc-500 mt-6">
            Don&apos;t have an account?{" "}
            <Link href="/sign-up" className="text-violet-400 hover:text-violet-300 font-medium">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
