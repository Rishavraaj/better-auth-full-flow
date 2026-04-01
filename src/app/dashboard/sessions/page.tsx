"use client";
import { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Monitor, Smartphone, Globe, Trash2, LogOut } from "lucide-react";

type SessionEntry = {
  session: {
    id: string;
    token: string;
    ipAddress?: string | null;
    userAgent?: string | null;
    createdAt: Date;
  };
  user: { name: string; email: string };
};

export default function SessionsPage() {
  const [sessions, setSessions] = useState<SessionEntry[]>([]);
  const [currentToken, setCurrentToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    authClient.multiSession.listDeviceSessions().then(({ data }) => {
      setSessions((data as unknown as SessionEntry[]) || []);
    });
    authClient.getSession().then(({ data }) => {
      setCurrentToken(data?.session?.token || null);
    });
  }, []);

  const revokeSession = async (token: string) => {
    setLoading(true);
    const { error } = await authClient.revokeSession({ token });
    if (error) setMsg({ type: "error", text: error.message || "Failed" });
    else {
      setSessions((prev) => prev.filter((s) => s.session.token !== token));
      setMsg({ type: "success", text: "Session revoked" });
    }
    setLoading(false);
  };

  const revokeAll = async () => {
    if (!confirm("Revoke all other sessions?")) return;
    setLoading(true);
    const { error } = await authClient.revokeOtherSessions();
    if (error) setMsg({ type: "error", text: error.message || "Failed" });
    else {
      setSessions((prev) => prev.filter((s) => s.session.token === currentToken));
      setMsg({ type: "success", text: "All other sessions revoked" });
    }
    setLoading(false);
  };

  const getDeviceIcon = (ua?: string | null) => {
    if (!ua) return Globe;
    if (/mobile|android|iphone/i.test(ua)) return Smartphone;
    return Monitor;
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Active Sessions</h1>
          <p className="text-zinc-500 text-sm mt-1">Manage where you&apos;re signed in</p>
        </div>
        {sessions.length > 1 && (
          <Button variant="danger" onClick={revokeAll} loading={loading} size="sm">
            <LogOut className="h-4 w-4" /> Revoke All Others
          </Button>
        )}
      </div>

      {msg && <Alert type={msg.type} message={msg.text} dismissible />}

      <div className="space-y-3">
        {sessions.length === 0 && (
          <div className="text-center py-12 text-zinc-500">
            <Monitor className="h-8 w-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No active sessions found</p>
          </div>
        )}
        {sessions.map(({ session }) => {
          const isCurrent = session.token === currentToken;
          const Icon = getDeviceIcon(session.userAgent);
          return (
            <div key={session.id} className={`glass rounded-xl p-4 flex items-center justify-between ${isCurrent ? "border-violet-500/30" : ""}`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isCurrent ? "bg-violet-500/20" : "bg-zinc-800"}`}>
                  <Icon className={`h-5 w-5 ${isCurrent ? "text-violet-400" : "text-zinc-400"}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-zinc-200">
                      {session.userAgent?.split(" ").slice(-1)[0] || "Unknown Device"}
                    </p>
                    {isCurrent && (
                      <span className="text-xs px-1.5 py-0.5 rounded-full bg-violet-500/20 text-violet-400">Current</span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500">
                    {session.ipAddress || "Unknown IP"} · {new Date(session.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {!isCurrent && (
                <Button variant="ghost" size="sm" onClick={() => revokeSession(session.token)}>
                  <Trash2 className="h-4 w-4 text-red-400" />
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
