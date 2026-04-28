import { NextRequest, NextResponse } from "next/server";
import { authenticateAdmin } from "../../middleware/betterAuth";
import { db as database } from "@/lib/db";

export async function GET(req: NextRequest) {
    const { admin, error } = await authenticateAdmin(req);
    if (error) return error;

    try {
        const applications = database.collection("applications");

        const { searchParams } = new URL(req.url);
        const status = searchParams.get("status");
        const paymentStatus = searchParams.get("paymentStatus");
        const applicantType = searchParams.get("applicantType");
        const search = searchParams.get("search");

        const filter: any = {};

        if (status && status !== "all") filter.applicationStatus = status;
        if (paymentStatus && paymentStatus !== "all") filter.paymentStatus = paymentStatus;
        if (applicantType && applicantType !== "all") filter.applicantType = applicantType;
        if (search) {
            const regex = { $regex: search, $options: "i" };
            filter.$or = [
                { applicationNumber: regex },
                { "personalDetails.firstName": regex },
                { "personalDetails.surname": regex },
                { "personalDetails.email": regex },
                { "programmeChoices.firstChoice.name": regex },
            ];
        }

        const [applicationsList, stats] = await Promise.all([
            applications.find(filter).sort({ createdAt: -1 }).limit(200).toArray(),
            applications.aggregate([
                {
                    $group: {
                        _id: null, total: { $sum: 1 },
                        pending: { $sum: { $cond: [{ $in: ["$applicationStatus", ["submitted", "under_review"]] }, 1, 0] } },
                        accepted: { $sum: { $cond: [{ $eq: ["$applicationStatus", "accepted"] }, 1, 0] } },
                        rejected: { $sum: { $cond: [{ $eq: ["$applicationStatus", "rejected"] }, 1, 0] } },
                    }
                }
            ]).toArray(),
        ]);

        return NextResponse.json({
            applications: applicationsList,
            stats: stats[0] || { total: 0, pending: 0, accepted: 0, rejected: 0 },
        });
    } catch (error) {
        console.error("Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}