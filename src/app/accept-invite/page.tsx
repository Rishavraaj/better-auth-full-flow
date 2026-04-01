"use client";
import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Building2, CheckCircle, Loader2 } from "lucide-react";

type InvitationDetails = {
  organizationName: string;
  inviterEmail: string;
  role: string;
};

function AcceptInviteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const invitationId = searchParams.get("id");
  const { data: session, isPending } = useSession();

  const [invitation, setInvitation] = useState<InvitationDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!invitationId) { setError("Invalid invitation link."); setLoading(false); return; }
    // Fetch invitation details
    authClient.organization.getInvitation({ query: { id: invitationId } })
      .then(({ data, error }) => {
        if (error || !data) setError("Invitation not found or expired.");
        else setInvitation({
          organizationName: (data as { organizationName?: string }).organizationName || "an organization",
          inviterEmail: (data as { inviterEmail?: string }).inviterEmail || "",
          role: (data as { role?: string }).role || "member",
        });
        setLoading(false);
      });
  }, [invitationId]);

  const handleAccept = async () => {
    if (!invitationId) return;
    // Must be signed in first
    if (!session) {
      router.push(`/sign-in?callbackURL=/accept-invite?id=${invitationId}`);
      return;
    }
    setAccepting(true);
    const { error } = await authClient.organization.acceptInvitation({ invitationId });
    if (error) setError(error.message || "Failed to accept invitation.");
    else setSuccess(true);
    setAccepting(false);
  };

  const handleDecline = async () => {
    if (!invitationId) return;
    await authClient.organization.rejectInvitation({ invitationId });
    router.push("/dashboard");
  };

  if (loading || isPending) {
    return (
      <div className="flex items-center justify-center gap-2 text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading invitation...
      </div>
    );
  }

  if (success) {
    return (
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/30">
          <CheckCircle className="h-7 w-7 text-emerald-400" />
        </div>
        <h2 className="text-xl font-semibold text-zinc-100">You&apos;re in!</h2>
        <p className="text-zinc-500 text-sm">You&apos;ve joined <span className="text-zinc-300 font-medium">{invitation?.organizationName}</span></p>
        <Button onClick={() => router.push("/dashboard/organizations")} className="w-full" size="lg">
          Go to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && <Alert type="error" message={error} />}

      {invitation && !error && (
        <>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-violet-500/20 border border-violet-500/20 flex items-center justify-center">
              <Building2 className="h-7 w-7 text-violet-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-zinc-100">{invitation.organizationName}</h2>
              <p className="text-sm text-zinc-500">
                Invited by <span className="text-zinc-300">{invitation.inviterEmail}</span>
              </p>
            </div>
          </div>

          <div className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-800 text-sm text-zinc-400">
            You&apos;ve been invited to join as a{" "}
            <span className="text-violet-400 font-medium">{invitation.role}</span>.
            {!session && (
              <p className="mt-2 text-amber-400">You&apos;ll need to sign in or create an account to accept.</p>
            )}
          </div>

          <div className="flex gap-3">
            <Button onClick={handleAccept} loading={accepting} className="flex-1" size="lg">
              Accept Invitation
            </Button>
            <Button onClick={handleDecline} variant="secondary" size="lg">
              Decline
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />
      </div>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-zinc-100">Organization Invitation</h1>
          <p className="text-zinc-500 text-sm mt-1">You&apos;ve been invited to join a team</p>
        </div>
        <div className="glass rounded-2xl p-8">
          <Suspense fallback={<div className="flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-zinc-500" /></div>}>
            <AcceptInviteContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
