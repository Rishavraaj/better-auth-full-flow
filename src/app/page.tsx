import Link from "next/link";
import { Shield, Zap, Lock, Users, Key, Smartphone } from "lucide-react";

const features = [
  { icon: Lock, title: "Email & Password", desc: "Secure sign-up and sign-in with email verification and password reset" },
  { icon: Zap, title: "OAuth Providers", desc: "One-click sign-in with GitHub and Google" },
  { icon: Smartphone, title: "Two-Factor Auth", desc: "TOTP authenticator app support with backup codes" },
  { icon: Users, title: "Organizations", desc: "Multi-tenant teams with roles, invitations, and permissions" },
  { icon: Key, title: "Session Management", desc: "View and revoke active sessions across all devices" },
  { icon: Shield, title: "Admin Panel", desc: "Manage users, roles, and ban/unban accounts" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="border-b border-zinc-800/50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-border flex items-center justify-center">
            <Shield className="h-4 w-4 text-white" />
          </div>
          <span className="font-semibold text-zinc-100">BetterAuth</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/sign-in" className="text-sm text-zinc-400 hover:text-zinc-200 transition-colors">Sign In</Link>
          <Link href="/sign-up" className="text-sm bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-lg transition-colors">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="relative flex flex-col items-center justify-center text-center px-4 py-32">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs mb-6">
          <Shield className="h-3 w-3" />
          Powered by Better Auth
        </div>

        <h1 className="text-5xl md:text-6xl font-bold mb-6">
          <span className="gradient-text">Authentication</span>
          <br />
          <span className="text-zinc-100">done right</span>
        </h1>

        <p className="text-zinc-400 text-lg max-w-xl mb-10">
          A full-featured auth system with email/password, OAuth, 2FA, organizations, session management, and admin controls.
        </p>

        <div className="flex items-center gap-4">
          <Link href="/sign-up" className="bg-violet-600 hover:bg-violet-500 text-white px-8 py-3 rounded-xl font-medium transition-all shadow-lg shadow-violet-500/20">
            Start for free
          </Link>
          <Link href="/sign-in" className="text-zinc-400 hover:text-zinc-200 px-8 py-3 rounded-xl border border-zinc-800 hover:border-zinc-700 transition-all">
            Sign in
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-5xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass rounded-2xl p-6 hover:border-violet-500/20 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center mb-4 group-hover:bg-violet-500/30 transition-colors">
                <Icon className="h-5 w-5 text-violet-400" />
              </div>
              <h3 className="font-semibold text-zinc-100 mb-1">{title}</h3>
              <p className="text-sm text-zinc-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
