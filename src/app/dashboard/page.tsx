import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Card } from "@/components/ui/card";
import { Shield, User, Building2, Key, CheckCircle, Clock } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;

  const stats = [
    { label: "Account Status", value: "Active", icon: CheckCircle, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
    { label: "Email Verified", value: user?.emailVerified ? "Yes" : "No", icon: Shield, color: user?.emailVerified ? "text-emerald-400" : "text-amber-400", bg: user?.emailVerified ? "bg-emerald-500/10 border-emerald-500/20" : "bg-amber-500/10 border-amber-500/20" },
    { label: "2FA Enabled", value: (user as { twoFactorEnabled?: boolean })?.twoFactorEnabled ? "On" : "Off", icon: Key, color: (user as { twoFactorEnabled?: boolean })?.twoFactorEnabled ? "text-emerald-400" : "text-zinc-400", bg: "bg-zinc-800/50 border-zinc-700/50" },
    { label: "Member Since", value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—", icon: Clock, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  ];

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-xl font-bold text-white">
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-zinc-100">Welcome back, {user?.name?.split(" ")[0]}!</h1>
            <p className="text-zinc-500 text-sm">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={`glass rounded-xl p-4 border ${bg}`}>
            <div className="flex items-center gap-2 mb-2">
              <Icon className={`h-4 w-4 ${color}`} />
              <span className="text-xs text-zinc-500">{label}</span>
            </div>
            <p className={`text-lg font-semibold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <h2 className="text-lg font-semibold text-zinc-100 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { href: "/dashboard/profile", label: "Edit Profile", desc: "Update your name and bio", icon: User, color: "violet" },
            { href: "/dashboard/security", label: "Security Settings", desc: "Manage 2FA and password", icon: Shield, color: "blue" },
            { href: "/dashboard/organizations", label: "Organizations", desc: "Manage your teams", icon: Building2, color: "emerald" },
          ].map(({ href, label, desc, icon: Icon, color }) => (
            <a
              key={href}
              href={href}
              className={`flex items-start gap-3 p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 hover:border-${color}-500/30 hover:bg-${color}-500/5 transition-all group`}
            >
              <div className={`w-8 h-8 rounded-lg bg-${color}-500/20 flex items-center justify-center shrink-0`}>
                <Icon className={`h-4 w-4 text-${color}-400`} />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-200 group-hover:text-zinc-100">{label}</p>
                <p className="text-xs text-zinc-500 mt-0.5">{desc}</p>
              </div>
            </a>
          ))}
        </div>
      </Card>
    </div>
  );
}
