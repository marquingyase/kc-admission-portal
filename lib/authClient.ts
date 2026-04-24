import { inferAdditionalFields } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"
import { Auth } from "./auth"

const authClient = createAuthClient({
    baseURL: process.env.BASE_URL!,
    plugins: [
        inferAdditionalFields<Auth>()
    ]
})

export const {
    signIn,
    signUp,
    signOut,
    useSession,
    sendVerificationEmail,
    resetPassword,
    updateUser,
    changePassword,
    changeEmail,
    getSession
} = authClient