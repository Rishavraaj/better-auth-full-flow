"use client";
import { useState, useEffect } from "react";
import { authClient, useSession } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import QRCode from "react-qr-code";
import { Shield, Key, Smartphone, Copy, Check, Fingerprint, Trash2, Phone } from "lucide-react";

type Passkey = { id: string; name?: string; createdAt: Date };

export default function SecurityPage() {
  const { data: session } = useSession();
  const twoFactorEnabled = (session?.user as { twoFactorEnabled?: boolean })?.twoFactorEnabled;

  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [twoFAPassword, setTwoFAPassword] = useState("");
  const [totpURI, setTotpURI] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [totpCode, setTotpCode] = useState("");
  const [twoFALoading, setTwoFALoading] = useState(false);
  const [twoFAMsg, setTwoFAMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const [passkeys, setPasskeys] = useState<Passkey[]>([]);
  const [passkeyLoading, setPasskeyLoading] = useState(false);
  const [passkeyMsg, setPasskeyMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [phone, setPhone] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [phoneStep, setPhoneStep] = useState<"input" | "verify">("input");
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [phoneMsg, setPhoneMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    authClient.passkey.listUserPasskeys().then(({ data }) => setPasskeys((data as Passkey[]) || []));
  }, []);

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault(); setPwdLoading(true); setPwdMsg(null);
    const { error } = await authClient.changePassword({ currentPassword: currentPwd, newPassword: newPwd, revokeOtherSessions: true });
    setPwdMsg(error ? { type: "error", text: error.message || "Failed" } : { type: "success", text: "Password changed!" });
    if (!error) { setCurrentPwd(""); setNewPwd(""); }
    setPwdLoading(false);
  };

  const enable2FA = async (e: React.FormEvent) => {
    e.preventDefault(); setTwoFALoading(true); setTwoFAMsg(null);
    const { data, error } = await authClient.twoFactor.enable({ password: twoFAPassword });
    if (error) setTwoFAMsg({ type: "error", text: error.message || "Failed" });
    else { setTotpURI(data?.totpURI || ""); setBackupCodes(data?.backupCodes || []); }
    setTwoFALoading(false);
  };

  const verifyTotp = async (e: React.FormEvent) => {
    e.preventDefault(); setTwoFALoading(true);
    const { error } = await authClient.twoFactor.verifyTotp({ code: totpCode });
    if (error) setTwoFAMsg({ type: "error", text: error.message || "Invalid code" });
    else { setTwoFAMsg({ type: "success", text: "2FA enabled!" }); setTotpURI(""); }
    setTwoFALoading(false);
  };

  const disable2FA = async () => {
    const pwd = prompt("Enter your password to disable 2FA:");
    if (!pwd) return;
    const { error } = await authClient.twoFactor.disable({ password: pwd });
    if (error) setTwoFAMsg({ type: "error", text: error.message || "Failed" });
    else setTwoFAMsg({ type: "success", text: "2FA disabled." });
  };

  const copyBackupCodes = () => {
    navigator.clipboard.writeText(backupCodes.join("\n"));
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const registerPasskey = async () => {
    setPasskeyMsg(null);
    const { error } = await (authClient.passkey.addPasskey as any)();
    setPasskeyLoading(true);
    if (error) setPasskeyMsg({ type: "error", text: (error as { message?: string })?.message || "Failed" });
    else {
      setPasskeyMsg({ type: "success", text: "Passkey registered!" });
      authClient.passkey.listUserPasskeys().then(({ data }) => setPasskeys((data as Passkey[]) || []));
    }
    setPasskeyLoading(false);
  };

  const deletePasskey = async (id: string) => {
    await authClient.passkey.deletePasskey({ id });
    setPasskeys((prev) => prev.filter((p) => p.id !== id));
  };

  const sendPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault(); setPhoneLoading(true); setPhoneMsg(null);
    const { error } = await authClient.phoneNumber.sendOtp({ phoneNumber: phone });
    if (error) setPhoneMsg({ type: "error", text: error.message || "Failed" });
    else { setPhoneStep("verify"); setPhoneMsg({ type: "success", text: "OTP sent! Check server logs in dev." }); }
    setPhoneLoading(false);
  };

  const verifyPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault(); setPhoneLoading(true); setPhoneMsg(null);
    const { error } = await authClient.phoneNumber.verify({ phoneNumber: phone, code: phoneOtp, updatePhoneNumber: true });
    if (error) setPhoneMsg({ type: "error", text: error.message || "Invalid OTP" });
    else { setPhoneMsg({ type: "success", text: "Phone number verified!" }); setPhoneStep("input"); setPhone(""); setPhoneOtp(""); }
    setPhoneLoading(false);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Security</h1>
        <p className="text-zinc-500 text-sm mt-1">Manage your password, 2FA, passkeys, and phone</p>
      </div>

      {/* Change Password */}
      <Card>
        <CardHeader><CardTitle>Change Password</CardTitle><CardDescription>Use a strong, unique password</CardDescription></CardHeader>
        {pwdMsg && <div className="mb-4"><Alert type={pwdMsg.type} message={pwdMsg.text} dismissible /></div>}
        <form onSubmit={changePassword} className="space-y-4">
          <Input label="Current Password" type="password" value={currentPwd} onChange={(e) => setCurrentPwd(e.target.value)} placeholder="••••••••" required />
          <Input label="New Password" type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="Min. 8 characters" required />
          <Button type="submit" loading={pwdLoading} size="sm"><Key className="h-4 w-4" /> Update Password</Button>
        </form>
      </Card>

      {/* 2FA */}
      <Card>
        <CardHeader>
          <CardTitle>Two-Factor Authentication</CardTitle>
          <CardDescription>{twoFactorEnabled ? "2FA is currently enabled" : "Add an extra layer of security"}</CardDescription>
        </CardHeader>
        {twoFAMsg && <div className="mb-4"><Alert type={twoFAMsg.type} message={twoFAMsg.text} dismissible /></div>}
        {twoFactorEnabled ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 text-sm"><Shield className="h-4 w-4" /><span>Two-factor authentication is active</span></div>
            <Button variant="danger" onClick={disable2FA} size="sm">Disable 2FA</Button>
          </div>
        ) : totpURI ? (
          <div className="space-y-4">
            <p className="text-sm text-zinc-400">Scan this QR code with your authenticator app:</p>
            <div className="bg-white p-4 rounded-xl w-fit"><QRCode value={totpURI} size={160} /></div>
            {backupCodes.length > 0 && (
              <div className="bg-zinc-900 rounded-lg p-4 border border-zinc-800">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium text-zinc-400">Backup Codes — save these!</p>
                  <button onClick={copyBackupCodes} className="text-xs text-violet-400 flex items-center gap-1">
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}{copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {backupCodes.map((code, i) => <code key={i} className="text-xs text-zinc-300 font-mono">{code}</code>)}
                </div>
              </div>
            )}
            <form onSubmit={verifyTotp} className="flex gap-2">
              <Input placeholder="Enter 6-digit code" value={totpCode} onChange={(e) => setTotpCode(e.target.value)} maxLength={6} className="text-center tracking-widest" />
              <Button type="submit" loading={twoFALoading} size="md">Verify</Button>
            </form>
          </div>
        ) : (
          <form onSubmit={enable2FA} className="space-y-4">
            <Input label="Confirm Password" type="password" value={twoFAPassword} onChange={(e) => setTwoFAPassword(e.target.value)} placeholder="Enter your password" required />
            <Button type="submit" loading={twoFALoading} size="sm"><Smartphone className="h-4 w-4" /> Enable 2FA</Button>
          </form>
        )}
      </Card>

      {/* Passkeys */}
      <Card>
        <CardHeader><CardTitle>Passkeys</CardTitle><CardDescription>Biometric or hardware key sign-in</CardDescription></CardHeader>
        {passkeyMsg && <div className="mb-4"><Alert type={passkeyMsg.type} message={passkeyMsg.text} dismissible /></div>}
        <div className="space-y-2 mb-4">
          {passkeys.map((pk) => (
            <div key={pk.id} className="flex items-center justify-between py-2 border-b border-zinc-800/50">
              <div className="flex items-center gap-3">
                <Fingerprint className="h-4 w-4 text-violet-400" />
                <div>
                  <p className="text-sm text-zinc-200">{pk.name || "Passkey"}</p>
                  <p className="text-xs text-zinc-500">{new Date(pk.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => deletePasskey(pk.id)}><Trash2 className="h-4 w-4 text-red-400" /></Button>
            </div>
          ))}
          {passkeys.length === 0 && <p className="text-sm text-zinc-600">No passkeys registered</p>}
        </div>
        <Button onClick={registerPasskey} loading={passkeyLoading} size="sm"><Fingerprint className="h-4 w-4" /> Register Passkey</Button>
      </Card>

      {/* Phone Number */}
      <Card>
        <CardHeader>
          <CardTitle>Phone Number</CardTitle>
          <CardDescription>
            {(session?.user as { phoneNumber?: string; phoneNumberVerified?: boolean })?.phoneNumber
              ? `Verified: ${(session?.user as { phoneNumber?: string }).phoneNumber}`
              : "Add a verified phone number"}
          </CardDescription>
        </CardHeader>
        {phoneMsg && <div className="mb-4"><Alert type={phoneMsg.type} message={phoneMsg.text} dismissible /></div>}
        {phoneStep === "input" ? (
          <form onSubmit={sendPhoneOtp} className="flex gap-2">
            <Input placeholder="+1234567890" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" className="flex-1" required />
            <Button type="submit" loading={phoneLoading} size="md"><Phone className="h-4 w-4" /> Send OTP</Button>
          </form>
        ) : (
          <form onSubmit={verifyPhoneOtp} className="flex gap-2">
            <Input placeholder="Enter OTP" value={phoneOtp} onChange={(e) => setPhoneOtp(e.target.value)} className="flex-1 text-center tracking-widest" maxLength={6} required />
            <Button type="submit" loading={phoneLoading} size="md">Verify</Button>
          </form>
        )}
      </Card>
    </div>
  );
}
