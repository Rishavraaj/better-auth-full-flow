"use client";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Building2, Plus, Users, Crown, UserPlus, Trash2, Mail, Check, X, Layers } from "lucide-react";

type Organization = { id: string; name: string; slug: string };
type Member = { id: string; userId: string; role: string; user: { name: string; email: string } };
type PendingInvite = { id: string; organizationId: string; organizationName: string; role: string; inviterEmail: string };
type OrgTeam = { id: string; name: string };
type TeamMember = { id: string; userId: string; teamId: string };

export default function OrganizationsPage() {
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [activeOrg, setActiveOrg] = useState<{ id: string; name: string; members?: Member[]; invitations?: { id: string; email: string; role: string; status: string }[]; teams?: OrgTeam[] } | null>(null);
  const [newTeamName, setNewTeamName] = useState("");
  const [teamMembers, setTeamMembers] = useState<Record<string, TeamMember[]>>({});
  const [expandedTeam, setExpandedTeam] = useState<string | null>(null);
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [creating, setCreating] = useState(false);
  const [orgName, setOrgName] = useState("");
  const [orgSlug, setOrgSlug] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    authClient.organization.list().then(({ data }) => setOrgs((data as Organization[]) || []));
    // Fetch invitations received by the current user
    authClient.organization.listUserInvitations().then(({ data }) => {
      setPendingInvites((data as unknown as PendingInvite[]) || []);
    });
  }, []);

  const acceptInvite = async (invitationId: string) => {
    const { error } = await authClient.organization.acceptInvitation({ invitationId });
    if (error) setMsg({ type: "error", text: error.message || "Failed" });
    else {
      setMsg({ type: "success", text: "Joined organization!" });
      setPendingInvites((prev) => prev.filter((i) => i.id !== invitationId));
      authClient.organization.list().then(({ data }) => setOrgs((data as Organization[]) || []));
    }
  };

  const rejectInvite = async (invitationId: string) => {
    await authClient.organization.rejectInvitation({ invitationId });
    setPendingInvites((prev) => prev.filter((i) => i.id !== invitationId));
  };

  const createOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await authClient.organization.create({ name: orgName, slug: orgSlug });
    if (error) setMsg({ type: "error", text: error.message || "Failed" });
    else {
      setOrgs((prev) => [...prev, data as Organization]);
      setCreating(false);
      setOrgName("");
      setOrgSlug("");
      setMsg({ type: "success", text: "Organization created!" });
    }
    setLoading(false);
  };

  const selectOrg = async (org: Organization) => {
    await authClient.organization.setActive({ organizationId: org.id });
    const { data } = await authClient.organization.getFullOrganization({ query: { organizationId: org.id } });
    setActiveOrg(data as { id: string; name: string; members?: Member[]; invitations?: { id: string; email: string; role: string; status: string }[]; teams?: OrgTeam[] });
  };

  const createTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrg || !newTeamName.trim()) return;
    const { data, error } = await authClient.organization.createTeam({ name: newTeamName, organizationId: activeOrg.id });
    if (!error && data) {
      setActiveOrg((prev) => prev ? { ...prev, teams: [...(prev.teams || []), data as OrgTeam] } : prev);
      setNewTeamName("");
    }
  };

  const toggleTeam = async (teamId: string) => {
    if (expandedTeam === teamId) { setExpandedTeam(null); return; }
    setExpandedTeam(teamId);
    if (!teamMembers[teamId]) {
      const { data } = await authClient.organization.listTeamMembers({ query: { teamId } });
      setTeamMembers((prev) => ({ ...prev, [teamId]: (data as TeamMember[]) || [] }));
    }
  };

  const addToTeam = async (teamId: string, userId: string) => {
    const { error } = await (authClient.organization as any).addTeamMember({ teamId, userId });
    if (!error) {
      const { data } = await authClient.organization.listTeamMembers({ query: { teamId } });
      setTeamMembers((prev) => ({ ...prev, [teamId]: (data as TeamMember[]) || [] }));
    }
  };

  const removeFromTeam = async (teamId: string, userId: string) => {
    await (authClient.organization as any).removeTeamMember({ teamId, userId });
    setTeamMembers((prev) => ({ ...prev, [teamId]: prev[teamId].filter((m) => m.userId !== userId) }));
  };

  const inviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrg) return;
    setLoading(true);
    const { error } = await authClient.organization.inviteMember({ email: inviteEmail, role: inviteRole as "member" | "admin", organizationId: activeOrg.id });
    if (error) setMsg({ type: "error", text: error.message || "Failed" });
    else { setMsg({ type: "success", text: `Invitation sent to ${inviteEmail}` }); setInviteEmail(""); setInviteRole("member"); }
    setLoading(false);
  };

  const deleteOrg = async (orgId: string) => {
    if (!confirm("Delete this organization?")) return;
    await authClient.organization.delete({ organizationId: orgId });
    setOrgs((prev) => prev.filter((o) => o.id !== orgId));
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Organizations</h1>
          <p className="text-zinc-500 text-sm mt-1">Manage your teams and workspaces</p>
        </div>
        <Button onClick={() => setCreating(!creating)} size="sm">
          <Plus className="h-4 w-4" /> New Org
        </Button>
      </div>

      {msg && <Alert type={msg.type} message={msg.text} dismissible />}

      {/* Pending Invitations */}
      {pendingInvites.length > 0 && (
        <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-violet-300">
            <Mail className="h-4 w-4" />
            Pending Invitations ({pendingInvites.length})
          </div>
          {pendingInvites.map((invite) => (
            <div key={invite.id} className="flex items-center justify-between bg-zinc-900/60 rounded-lg px-4 py-3">
              <div>
                <p className="text-sm font-medium text-zinc-200">{invite.organizationName}</p>
                <p className="text-xs text-zinc-500">Role: <span className="text-violet-400">{invite.role}</span></p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => acceptInvite(invite.id)}>
                  <Check className="h-4 w-4" /> Accept
                </Button>
                <Button size="sm" variant="ghost" onClick={() => rejectInvite(invite.id)}>
                  <X className="h-4 w-4 text-red-400" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Form */}
      {creating && (
        <Card>
          <CardHeader><CardTitle>Create Organization</CardTitle></CardHeader>
          <form onSubmit={createOrg} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-zinc-300">Name</label>
              <input value={orgName} onChange={(e) => { setOrgName(e.target.value); setOrgSlug(e.target.value.toLowerCase().replace(/\s+/g, "-")); }} placeholder="Acme Inc." required className="w-full rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-zinc-300">Slug</label>
              <input value={orgSlug} onChange={(e) => setOrgSlug(e.target.value)} placeholder="acme-inc" required className="w-full rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none" />
            </div>
            <div className="flex gap-2">
              <Button type="submit" loading={loading} size="sm">Create</Button>
              <Button type="button" variant="ghost" onClick={() => setCreating(false)} size="sm">Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Org List */}
      <div className="grid gap-3">
        {orgs.length === 0 && (
          <div className="text-center py-12 text-zinc-500">
            <Building2 className="h-8 w-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No organizations yet</p>
          </div>
        )}
        {orgs.map((org) => (
          <div key={org.id} className="glass rounded-xl p-4 flex items-center justify-between hover:border-violet-500/20 transition-all cursor-pointer" onClick={() => selectOrg(org)}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-violet-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-200">{org.name}</p>
                <p className="text-xs text-zinc-500">/{org.slug}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); deleteOrg(org.id); }}>
              <Trash2 className="h-4 w-4 text-red-400" />
            </Button>
          </div>
        ))}
      </div>

      {/* Active Org Detail */}
      {activeOrg && (
        <Card>
          <CardHeader>
            <CardTitle>{activeOrg.name}</CardTitle>
            <CardDescription>Members & Invitations</CardDescription>
          </CardHeader>
          <div className="space-y-2 mb-6">
            {(activeOrg.members || []).map((member: Member) => (
              <div key={member.id} className="flex items-center justify-between py-2 border-b border-zinc-800/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-medium text-zinc-300">
                    {member.user.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm text-zinc-200">{member.user.name}</p>
                    <p className="text-xs text-zinc-500">{member.user.email}</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${member.role === "owner" ? "bg-amber-500/20 text-amber-400" : "bg-zinc-800 text-zinc-400"}`}>
                  {member.role === "owner" && <Crown className="h-3 w-3 inline mr-1" />}{member.role}
                </span>
              </div>
            ))}
            {/* Pending invitations */}
            {(activeOrg.invitations || []).filter(i => i.status === "pending").map((inv) => (
              <div key={inv.id} className="flex items-center justify-between py-2 border-b border-zinc-800/50 opacity-60">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-zinc-800 border border-dashed border-zinc-600 flex items-center justify-center">
                    <Mail className="h-3.5 w-3.5 text-zinc-500" />
                  </div>
                  <div>
                    <p className="text-sm text-zinc-400">{inv.email}</p>
                    <p className="text-xs text-zinc-600">Invitation pending</p>
                  </div>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
                  {inv.role}
                </span>
              </div>
            ))}
          </div>
          <form onSubmit={inviteMember} className="flex gap-2">
            <input placeholder="Invite by email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} type="email" required className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none" />
            <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="rounded-lg border border-zinc-800 bg-zinc-900/50 px-3 py-2.5 text-sm text-zinc-300 focus:border-violet-500 focus:outline-none">
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <Button type="submit" loading={loading} size="md">
              <UserPlus className="h-4 w-4" /> Invite
            </Button>
          </form>

          {/* Teams */}
          <div className="mt-6 pt-6 border-t border-zinc-800/50">
            <div className="flex items-center gap-2 mb-3">
              <Layers className="h-4 w-4 text-zinc-400" />
              <p className="text-sm font-medium text-zinc-300">Teams</p>
            </div>
            <div className="space-y-2 mb-3">
              {(activeOrg.teams || []).length === 0 && <p className="text-xs text-zinc-600">No teams yet</p>}
              {(activeOrg.teams || []).map((team) => {
                const members = teamMembers[team.id] || [];
                const memberUserIds = new Set(members.map((m) => m.userId));
                const isExpanded = expandedTeam === team.id;
                return (
                  <div key={team.id} className="rounded-lg border border-zinc-800 overflow-hidden">
                    <button onClick={() => toggleTeam(team.id)} className="w-full flex items-center justify-between px-3 py-2 bg-zinc-900/50 hover:bg-zinc-800/50 transition-colors">
                      <div className="flex items-center gap-2">
                        <Layers className="h-3.5 w-3.5 text-violet-400" />
                        <span className="text-sm text-zinc-300">{team.name}</span>
                        <span className="text-xs text-zinc-600">({members.length} members)</span>
                      </div>
                      <Users className="h-3.5 w-3.5 text-zinc-500" />
                    </button>
                    {isExpanded && (
                      <div className="px-3 py-2 space-y-1 bg-zinc-950/50">
                        {(activeOrg.members || []).map((member) => {
                          const inTeam = memberUserIds.has(member.userId);
                          return (
                            <div key={member.id} className="flex items-center justify-between py-1">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-xs text-zinc-400">
                                  {member.user.name?.[0]?.toUpperCase()}
                                </div>
                                <span className="text-xs text-zinc-300">{member.user.name}</span>
                              </div>
                              {inTeam ? (
                                <button onClick={() => removeFromTeam(team.id, member.userId)} className="text-xs text-red-400 hover:text-red-300 px-2 py-0.5 rounded border border-red-500/20 hover:border-red-500/40 transition-colors">
                                  Remove
                                </button>
                              ) : (
                                <button onClick={() => addToTeam(team.id, member.userId)} className="text-xs text-violet-400 hover:text-violet-300 px-2 py-0.5 rounded border border-violet-500/20 hover:border-violet-500/40 transition-colors">
                                  Add
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <form onSubmit={createTeam} className="flex gap-2">
              <input placeholder="New team name" value={newTeamName} onChange={(e) => setNewTeamName(e.target.value)} required className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none" />
              <Button type="submit" size="sm"><Plus className="h-4 w-4" /> Add</Button>
            </form>
          </div>
        </Card>
      )}
    </div>
  );
}
