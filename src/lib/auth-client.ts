import { createAuthClient } from "better-auth/react";
import { twoFactorClient } from "better-auth/client/plugins";
import { organizationClient } from "better-auth/client/plugins";
import { adminClient } from "better-auth/client/plugins";
import { multiSessionClient } from "better-auth/client/plugins";
import { magicLinkClient } from "better-auth/client/plugins";
import { usernameClient } from "better-auth/client/plugins";
import { phoneNumberClient } from "better-auth/client/plugins";
import { passkeyClient } from "@better-auth/passkey/client";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  plugins: [
    twoFactorClient({
      onTwoFactorRedirect() {
        window.location.href = "/two-factor";
      },
    }),
    organizationClient({ teams: { enabled: true } }),
    adminClient(),
    multiSessionClient(),
    magicLinkClient(),
    usernameClient(),
    phoneNumberClient(),
    passkeyClient(),
  ],
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;
