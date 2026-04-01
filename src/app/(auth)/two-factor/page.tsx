"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { ShieldCheck } from "lucide-react";

export default function TwoFactorPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [method, setMethod] = useState<"totp" | "otp" | "backup">("totp");

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    let result;
    if (method === "totp") {
      result = await authClient.twoFactor.verifyTotp({ code, trustDevice: true });
    } else if (method === "otp") {
      result = await authClient.twoFactor.verifyOtp({ code, trustDevice: true });
    } else {
      result = await authClient.twoFactor.verifyBackupCode({ code });
    }

    if (result.error) setError(result.error.message || "Verification failed");
    else router.push("/dashboard");
    setLoading(false);
  };

  const sendOtp = async () => {
    await authClient.twoFactor.sendOtp();
    setMethod("otp");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-violet-500/20 border border-violet-500/30 mb-4">
            <ShieldCheck className="h-6 w-6 text-violet-400" />
          </div>
          <h1 className="text-2xl font-bold text-zinc-100">Two-factor auth</h1>
          <p className="text-zinc-500 text-sm mt-1">Enter your verification code</p>
        </div>

        <div className="glass rounded-2xl p-8">
          {/* Method tabs */}
          <div className="flex gap-1 p-1 bg-zinc-900 rounded-lg mb-6">
            {(["totp", "otp", "backup"] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMethod(m); if (m === "otp") sendOtp(); }}
                className={`flex-1 py-1.5 text-xs rounded-md transition-all ${method === m ? "bg-violet-600 text-white" : "text-zinc-500 hover:text-zinc-300"}`}
              >
                {m === "totp" ? "Authenticator" : m === "otp" ? "Email OTP" : "Backup Code"}
              </button>
            ))}
          </div>

          {error && <div className="mb-4"><Alert type="error" message={error} dismissible /></div>}

          <form onSubmit={handleVerify} className="space-y-4">
            <Input
              label={method === "backup" ? "Backup Code" : "Verification Code"}
              type="text"
              placeholder={method === "backup" ? "Enter backup code" : "000000"}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={method === "backup" ? 20 : 6}
              className="text-center text-2xl tracking-widest"
              required
            />
            <Button type="submit" loading={loading} className="w-full" size="lg">
              Verify
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
