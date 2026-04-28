import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireSuperAdmin } from "@/app/api/middleware/betterAuth";
import { db as database } from "@/lib/db";

// Update admin role/status
export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { admin, error } = await requireSuperAdmin()(req);
    if (error) return error;

    try {
        const updates = await req.json();
        const users = database.collection("user");

        // Don't allow changing role to super_admin
        if (updates.role === "super_admin") {
            return NextResponse.json(
                { success: false, message: "Cannot assign super_admin role through UI" },
                { status: 400 }
            );
        }

        // Update user in database
        const result = await users.findOneAndUpdate(
            { _id: new ObjectId(id) },
            {
                $set: {
                    ...updates,
                    updatedAt: new Date(),
                },
            },
            { returnDocument: "after", projection: { hashedPassword: 0, password: 0 } }
        );

        if (!result) {
            return NextResponse.json(
                { success: false, message: "Admin not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Admin updated successfully",
            admin: result,
        });
    } catch (error) {
        console.error("Error updating admin:", error);
        return NextResponse.json(
            { success: false, message: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const { admin, error } = await requireSuperAdmin()(req);
    if (error) return error;

    try {
        const users = database.collection("user");
        const result = await users.findOneAndDelete({ _id: new ObjectId(id) });
        if (!result) {
            return NextResponse.json(
                { success: false, message: "Admin not found" },
                { status: 404 }
            );
        }
        return NextResponse.json({ success: true, message: "Admin deleted successfully" });
    } catch (error) {
        console.error("Error deleting admin:", error);
        return NextResponse.json(
            { success: false, message: "Internal server error" },
            { status: 500 }
        );
    }
}