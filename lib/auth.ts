import { betterAuth, BetterAuthPlugin } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { client, db } from "./db";
import { nextCookies } from "better-auth/next-js";
import { hashPassword, verifyPassword } from "./argon2";
import { sendEmailAction } from "@/actions/sendEmailAction";
import { normalizeName, VALID_DOMAINS } from "./utils";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { phoneNumber } from "better-auth/plugins";

interface User {
    email: string;
    name: string;
}

export const auth = betterAuth({
    database: mongodbAdapter(db, {
        client
    }),
    user: {
        additionalFields: {
            phoneNumber: {
                type: "string",
                required: true,
            },
        },
        changeEmail: {
            enabled: true,
            sendChangeEmailConfirmation: async ({ user, newEmail, url }: { user: User; newEmail: string; url: string }) => {
                void sendEmailAction({
                    to: user.email,
                    subject: 'Approve email change',
                    meta: {
                        description: `Click the link to approve the change to ${newEmail}: ${url}`,
                        link: String(url)
                    },
                })
            }
        }
    },
    emailVerification: {
        sendOnSignUp: true,
        expiresIn: 60 * 60,
        autoSignInAfterVerification: true,
        sendVerificationEmail: async ({ user, url }: { user: User; url: string }) => {
            const link = new URL(url);
            link.searchParams.set("callbackURL", "/verify");

            await sendEmailAction({
                to: user.email,
                subject: "Verify your email address",
                meta: {
                    description:
                        "Please verify your email address to complete the registration process.",
                    link: String(link),
                },
            });
        },
    },
    emailAndPassword: {
        enabled: true,
        autoSignIn: false,
        minPasswordLength: 8,
        maxPasswordLength: 128,
        requireEmailVerification: true,
        password: {
            hash: hashPassword,
            verify: verifyPassword
        },
         sendResetPassword: async ({ user, url, token }, request) => {
            const link = new URL(url);
            link.searchParams.set("callbackURL", "/reset-password");

            await sendEmailAction({
                to: user.email,
                subject: "Reset your password",
                meta: {
                    description: "Please click the link below to reset your password.",
                    link: String(link),
                },
            });
        },
    },
    hooks: {
        before: createAuthMiddleware(async (ctx) => {
            if (ctx.path === "/sign-up/email") {
                const email = String(ctx.body.email);
                const domain = email.split("@")[1].toLowerCase();

                if (!VALID_DOMAINS().includes(domain)) {
                    throw new APIError("BAD_REQUEST", {
                        message: "Invalid domain. Please use a valid email.",
                    });
                }

                const name = normalizeName(ctx.body.name);

                return {
                    context: { ...ctx, body: { ...ctx.body, name } },
                };
            }

            if (ctx.path === "/update-user" && ctx.body.name) {
                const name = normalizeName(ctx.body.name);

                return {
                    context: { ...ctx, body: { ...ctx.body, name } },
                };
            }
        }),
    },
    sessions: {
        maxAge: 60 * 60 * 24 * 30, // 30 days
        updateAge: 60 * 60 * 24, // 24 hours
    },
    account: {
        accountLinking: { enabled: false }
    },
    trustedOrigins: [process.env.NEXTAUTH_TRUSTED_ORIGIN!],
    plugins: [nextCookies(), phoneNumber() as BetterAuthPlugin],
});


export type ErrorCode = keyof typeof auth.$ERROR_CODES | "UnknownError";
export type Auth = typeof auth;