import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin } from "../../middleware/betterAuth";
import { db as database } from "@/lib/db";
import { auth } from "@/lib/auth";

// Get all admins (super admin only)
export async function GET(req: NextRequest) {
    const { admin, error } = await requireSuperAdmin()(req);
    if (error) return error;

    try {
        const users = database.collection("user");
        const accounts = database.collection("account");
        const sessions = database.collection("session");

        // Get all users with admin or super_admin role
        const adminList = await users
            .find(
                { role: { $in: ["admin", "super_admin"] } }
            )
            .sort({ createdAt: -1 })
            .toArray();

        // Enrich admin data with account and session info
        const enrichedAdmins = await Promise.all(
            adminList.map(async (user) => {
                // Get account info (email verification status, etc.)
                const account = await accounts.findOne({ userId: user._id });
                
                // Get last session
                const lastSession = await sessions.findOne(
                    { userId: user._id },
                    { sort: { createdAt: -1 } }
                );

                return {
                    _id: user._id.toString(),
                    name: user.name || "N/A",
                    email: user.email,
                    role: user.role || "admin",
                    status: user.status || "active",
                    emailVerified: user.emailVerified || false,
                    phoneNumber: user.phoneNumber || "",
                    createdAt: user.createdAt,
                    updatedAt: user.updatedAt,
                    lastLogin: lastSession?.createdAt || null,
                    hasPassword: !!account?.password,
                };
            })
        );

        return NextResponse.json({ 
            success: true, 
            admins: enrichedAdmins 
        });
    } catch (error) {
        console.error("Error fetching admins:", error);
        return NextResponse.json(
            { success: false, message: "Internal server error" },
            { status: 500 }
        );
    }
}

// Create new admin (super admin only)
export async function POST(req: NextRequest) {
    const { admin, error } = await requireSuperAdmin()(req);
    if (error) return error;

    try {
        const { email, password, name, role, phoneNumber } = await req.json();

        // Validate input
        if (!email || !password || !name || !role) {
            return NextResponse.json(
                { success: false, message: "All fields are required" },
                { status: 400 }
            );
        }

        if (!["admin"].includes(role)) {
            return NextResponse.json(
                { success: false, message: "Invalid role. Only 'admin' role can be assigned" },
                { status: 400 }
            );
        }

        // Use Better Auth to create user with admin role
        const response = await auth.api.signUpEmail({
            body: {
                email,
                password,
                name,
                phoneNumber,
                role: role,
            },
        });



        return NextResponse.json({
            success: true,
            message: "Admin created successfully",
            admin: {
                id: response?.user?.id,
                email,
                name,
                role,
                phoneNumber,
            },
        });
    } catch (error) {
        console.error("Error creating admin:", error);
        return NextResponse.json(
            { success: false, message: "Internal server error" },
            { status: 500 }
        );
    }
}