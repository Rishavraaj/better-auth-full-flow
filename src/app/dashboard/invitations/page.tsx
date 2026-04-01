"use client";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Building2, Check, X, Clock, Mail } from "lucide-react";

type Invite = {
  id: string;
  organizationId: string;
  organizationName: string;
  role: string;
  status: string;
  expiresAt: string;
};

export default function InvitationsPage() {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchInvites = async () => {
    const { data } = await authClient.organization.listUserInvitations();
    setInvites((data as unknown as Invite[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchInvites(); }, []);

  const accept = async (invitationId: string, orgName: string) => {
    const { error } = await authClient.organization.acceptInvitation({ invitationId });
    if (error) setMsg({ type: "error", text: error.message || "Failed" });
    else {
      setMsg({ type: "success", text: `Joined ${orgName}!` });
      fetchInvites();
    }
  };

  const reject = async (invitationId: string) => {
    await authClient.organization.rejectInvitation({ invitationId });
    fetchInvites();
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Invitations</h1>
        <p className="text-zinc-500 text-sm mt-1">Organizations you&apos;ve been invited to join</p>
      </div>

      {msg && <Alert type={msg.type} message={msg.text} dismissible />}

      {loading && <p className="text-zinc-500 text-sm">Loading...</p>}

      {!loading && invites.length === 0 && (
        <div className="text-center py-16 text-zinc-600">
          <Mail className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No pending invitations</p>
        </div>
      )}

      <div className="space-y-3">
        {invites.map((invite) => (
          <div key={invite.id} className="glass rounded-xl p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-violet-500/20 border border-violet-500/20 flex items-center justify-center shrink-0">
                <Building2 className="h-5 w-5 text-violet-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-100">{invite.organizationName}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs px-1.5 py-0.5 rounded-full bg-violet-500/20 text-violet-400">
                    {invite.role}
                  </span>
                  <span className="text-xs text-zinc-600 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Expires {new Date(invite.expiresAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button size="sm" onClick={() => accept(invite.id, invite.organizationName)}>
                <Check className="h-4 w-4" /> Accept
              </Button>
              <Button size="sm" variant="ghost" onClick={() => reject(invite.id)}>
                <X className="h-4 w-4 text-red-400" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
