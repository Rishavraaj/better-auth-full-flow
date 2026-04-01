"use client";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useSession } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { User, Mail, FileText, Trash2 } from "lucide-react";

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const [name, setName] = useState(session?.user?.name || "");
  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  if (isPending) return <div className="text-zinc-500">Loading...</div>;

  const updateName = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const { error } = await authClient.updateUser({ name });
    setMsg(error ? { type: "error", text: error.message || "Failed" } : { type: "success", text: "Name updated!" });
    setLoading(false);
  };

  const changeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailLoading(true);
    setMsg(null);
    const { error } = await authClient.changeEmail({ newEmail, callbackURL: window.location.href });
    setMsg(error ? { type: "error", text: error.message || "Failed" } : { type: "success", text: "Verification sent to your current email." });
    setEmailLoading(false);
  };

  const deleteAccount = async () => {
    if (!confirm("Are you sure? This cannot be undone.")) return;
    setDeleteLoading(true);
    await authClient.deleteUser({ callbackURL: "/sign-in" });
    setDeleteLoading(false);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Profile</h1>
        <p className="text-zinc-500 text-sm mt-1">Manage your personal information</p>
      </div>

      {msg && <Alert type={msg.type} message={msg.text} dismissible />}

      {/* Avatar */}
      <Card>
        <CardHeader>
          <CardTitle>Avatar</CardTitle>
          <CardDescription>Your profile picture</CardDescription>
        </CardHeader>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-2xl font-bold text-white">
            {session?.user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-200">{session?.user?.name}</p>
            <p className="text-xs text-zinc-500">{session?.user?.email}</p>
          </div>
        </div>
      </Card>

      {/* Update Name */}
      <Card>
        <CardHeader>
          <CardTitle>Display Name</CardTitle>
          <CardDescription>Update your public name</CardDescription>
        </CardHeader>
        <form onSubmit={updateName} className="space-y-4">
          <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          <Button type="submit" loading={loading} size="sm">
            <User className="h-4 w-4" /> Save Name
          </Button>
        </form>
      </Card>

      {/* Change Email */}
      <Card>
        <CardHeader>
          <CardTitle>Email Address</CardTitle>
          <CardDescription>Current: {session?.user?.email}</CardDescription>
        </CardHeader>
        <form onSubmit={changeEmail} className="space-y-4">
          <Input label="New Email" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="new@example.com" />
          <Input label="Current Password" type="password" value={emailPassword} onChange={(e) => setEmailPassword(e.target.value)} placeholder="Confirm with password" />
          <Button type="submit" loading={emailLoading} size="sm">
            <Mail className="h-4 w-4" /> Change Email
          </Button>
        </form>
      </Card>

      {/* Delete Account */}
      <Card className="border border-red-500/20">
        <CardHeader>
          <CardTitle>Danger Zone</CardTitle>
          <CardDescription>Permanently delete your account and all data</CardDescription>
        </CardHeader>
        <Button variant="danger" onClick={deleteAccount} loading={deleteLoading} size="sm">
          <Trash2 className="h-4 w-4" /> Delete Account
        </Button>
      </Card>
    </div>
  );
}
