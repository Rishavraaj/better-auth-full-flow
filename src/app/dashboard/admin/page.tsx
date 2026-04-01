"use client";
import { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, Ban, CheckCircle, Shield } from "lucide-react";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  banned: boolean;
  createdAt: Date;
};

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    const { data, error } = await authClient.admin.listUsers({ query: { limit: 50 } });
    if (error) {
      setMsg({ type: "error", text: "Access denied. Admin role required." });
    } else {
      setUsers((data?.users as User[]) || []);
    }
    setLoading(false);
  };

  const banUser = async (userId: string) => {
    const { error } = await authClient.admin.banUser({ userId });
    if (error) setMsg({ type: "error", text: error.message || "Failed" });
    else { setMsg({ type: "success", text: "User banned" }); fetchUsers(); }
  };

  const unbanUser = async (userId: string) => {
    const { error } = await authClient.admin.unbanUser({ userId });
    if (error) setMsg({ type: "error", text: error.message || "Failed" });
    else { setMsg({ type: "success", text: "User unbanned" }); fetchUsers(); }
  };

  const setRole = async (userId: string, role: string) => {
    const { error } = await authClient.admin.setRole({ userId, role: role as "user" | "admin" });
    if (error) setMsg({ type: "error", text: error.message || "Failed" });
    else { setMsg({ type: "success", text: "Role updated" }); fetchUsers(); }
  };

  const filtered = users.filter(
    (u) => u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Admin Panel</h1>
        <p className="text-zinc-500 text-sm mt-1">Manage users and permissions</p>
      </div>

      {msg && <Alert type={msg.type} message={msg.text} dismissible />}

      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
          <CardDescription>{users.length} total users</CardDescription>
        </CardHeader>

        <Input
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-4"
        />

        <div className="space-y-2">
          {filtered.map((user) => (
            <div key={user.id} className="flex items-center justify-between py-3 border-b border-zinc-800/50 last:border-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-medium text-zinc-300">
                  {user.name?.[0]?.toUpperCase() || "?"}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-zinc-200">{user.name}</p>
                    {user.banned && <span className="text-xs px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-400">Banned</span>}
                    {user.role === "admin" && <span className="text-xs px-1.5 py-0.5 rounded-full bg-violet-500/20 text-violet-400">Admin</span>}
                  </div>
                  <p className="text-xs text-zinc-500">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={user.role}
                  onChange={(e) => setRole(user.id, e.target.value)}
                  className="text-xs bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-zinc-300"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
                {user.banned ? (
                  <Button variant="ghost" size="sm" onClick={() => unbanUser(user.id)}>
                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                  </Button>
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => banUser(user.id)}>
                    <Ban className="h-4 w-4 text-red-400" />
                  </Button>
                )}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-8 text-zinc-500">
              <Users className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No users found</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
