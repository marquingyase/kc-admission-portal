import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { db as database } from "@/lib/db";
import { authenticateAdmin } from "@/app/api/middleware/betterAuth";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { admin, error } = await authenticateAdmin(req);
    if (error) return error;

    try {
        const { id } = await params;
        const applications = database.collection("applications");

        if (!ObjectId.isValid(id)) {
            return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
        }

        const application = await applications.findOne({ _id: new ObjectId(id) });

        if (!application) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }

        return NextResponse.json({ application });
    } catch (error) {
        console.error("Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { admin, error } = await authenticateAdmin(req);
    if (error) return error;

    try {
        const { id } = await params;
        const body = await req.json();
        const applications = database.collection("applications");

        if (!ObjectId.isValid(id)) {
            return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
        }

        const result = await applications.findOneAndUpdate(
            { _id: new ObjectId(id) },
            { $set: { ...body, updatedAt: new Date() } },
            { returnDocument: "after" }
        );

        if (!result) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true, application: result });
    } catch (error) {
        console.error("Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}