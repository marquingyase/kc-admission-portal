import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin } from "../../middleware/betterAuth";
import { db as database } from "@/lib/db";
import { auth } from "@/lib/auth";

// Get all admins (super admin only)
export async function GET(req: NextRequest) {
    const { admin, error } = await requireSuperAdmin()(req);
    if (error) return error;

    try {

        // Get users with admin roles from your user collection
        const users = database.collection("users");

        const adminList = await users
            .find(
                { role: { $in: ["admin", "super_admin"] } },
                // { projection: { password: 0, hashedPassword: 0 } }
            )
            .sort({ createdAt: -1 })
            .toArray();

        return NextResponse.json({ success: true, admins: adminList });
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