import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { twoFactor } from "better-auth/plugins/two-factor";
import { organization } from "better-auth/plugins";
import { admin } from "better-auth/plugins";
import { bearer } from "better-auth/plugins";
import { multiSession } from "better-auth/plugins";
import { openAPI } from "better-auth/plugins";
import { magicLink } from "better-auth/plugins";
import { username } from "better-auth/plugins";
import { phoneNumber } from "better-auth/plugins";
import { passkey } from "@better-auth/passkey";
import { nextCookies } from "better-auth/next-js";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

export const auth = betterAuth({
  appName: "BetterAuth App",
  database: prismaAdapter(prisma, { provider: "postgresql" }),

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    sendResetPassword: async ({ user, url }) => {
      console.log(`Password reset link for ${user.email}: ${url}`);
    },
  },

  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      console.log(`Verification link for ${user.email}: ${url}`);
    },
    sendOnSignUp: true,
  },

  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: { enabled: true, maxAge: 60 * 5 },
  },

  user: {
    changeEmail: { enabled: true },
    deleteUser: { enabled: true },
    additionalFields: {
      bio: { type: "string", required: false, defaultValue: "" },
    },
  },

  account: { accountLinking: { enabled: true } },

  rateLimit: {
    enabled: true,
    window: 10,
    max: 100,
    customRules: {
      "/api/auth/sign-in/email": { window: 60, max: 5 },
      "/api/auth/sign-up/email": { window: 60, max: 3 },
    },
  },

  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
  },

  plugins: [
    twoFactor({
      issuer: "BetterAuth App",
      totpOptions: { digits: 6, period: 30 },
      backupCodeOptions: { amount: 10, length: 10 },
      twoFactorCookieMaxAge: 600,
    }),
    organization({
      allowUserToCreateOrganization: true,
      organizationLimit: 10,
      membershipLimit: 100,
      teams: { enabled: true },
      sendInvitationEmail: async (data) => {
        const url = `${process.env.BETTER_AUTH_URL}/accept-invite?id=${data.invitation.id}`;
        console.log(`\n📧 INVITATION EMAIL\nTo: ${data.email}\nOrg: ${data.organization.name}\nAccept URL: ${url}\n`);
      },
    }),
    admin(),
    bearer(),
    multiSession(),
    openAPI(),
    magicLink({
      sendMagicLink: async ({ email, url }) => {
        console.log(`\n🔗 MAGIC LINK\nTo: ${email}\nURL: ${url}\n`);
      },
    }),
    username(),
    phoneNumber({
      sendOTP: async ({ phoneNumber, code }) => {
        console.log(`\n📱 PHONE OTP\nTo: ${phoneNumber}\nCode: ${code}\n`);
      },
    }),
    passkey({
      rpName: "BetterAuth App",
      rpID: process.env.NODE_ENV === "production"
        ? new URL(process.env.BETTER_AUTH_URL!).hostname
        : "localhost",
      origin: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    }),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
