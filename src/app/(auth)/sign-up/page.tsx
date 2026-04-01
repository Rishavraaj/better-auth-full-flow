"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { GitBranch, Globe, Eye, EyeOff, Shield } from "lucide-react";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError("");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (authClient.signUp.email as any)({
      name, email, password,
      username: username || undefined,
      callbackURL: "/dashboard",
    });
    if (error) setError(error.message || "Sign up failed");
    else { setSuccess("Account created! Redirecting..."); setTimeout(() => router.push("/dashboard"), 1500); }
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
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl" />
      </div>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl gradient-border mb-4">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold gradient-text">Create account</h1>
          <p className="text-zinc-500 text-sm mt-1">Start your journey today</p>
        </div>
        <div className="glass rounded-2xl p-8">
          {error && <div className="mb-4"><Alert type="error" message={error} dismissible /></div>}
          {success && <div className="mb-4"><Alert type="success" message={success} /></div>}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <Button variant="secondary" onClick={() => handleSocial("github")} loading={socialLoading === "github"} className="w-full"><GitBranch className="h-4 w-4" /> GitHub</Button>
            <Button variant="secondary" onClick={() => handleSocial("google")} loading={socialLoading === "google"} className="w-full"><Globe className="h-4 w-4" /> Google</Button>
          </div>
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-800" /></div>
            <div className="relative flex justify-center text-xs text-zinc-500"><span className="bg-zinc-950 px-3">or continue with email</span></div>
          </div>
          <form onSubmit={handleSignUp} className="space-y-4">
            <Input label="Full Name" type="text" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label="Username (optional)" type="text" placeholder="johndoe" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))} />
            <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <div className="relative">
              <Input label="Password" type={showPassword ? "text" : "password"} placeholder="Min. 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-8 text-zinc-500 hover:text-zinc-300">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <Button type="submit" loading={loading} className="w-full" size="lg">Create Account</Button>
          </form>
          <p className="text-center text-sm text-zinc-500 mt-6">
            Already have an account?{" "}
            <Link href="/sign-in" className="text-violet-400 hover:text-violet-300 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
