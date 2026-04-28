import { NextRequest, NextResponse } from "next/server";
import { authenticateAdmin } from "../../middleware/betterAuth";
import { db as database } from "@/lib/db";

export async function GET(req: NextRequest) {
    const { admin, error } = await authenticateAdmin(req);
    if (error) return error;

    try {

        const applications = database.collection("applications");
        const payments = database.collection("payments");
        const users = database.collection("users");

        // Get application statistics
        const applicationStats = await applications
            .aggregate([
                {
                    $group: {
                        _id: null,
                        total: { $sum: 1 },
                        drafts: {
                            $sum: {
                                $cond: [{ $eq: ["$applicationStatus", "draft"] }, 1, 0],
                            },
                        },
                        submitted: {
                            $sum: {
                                $cond: [{ $eq: ["$applicationStatus", "submitted"] }, 1, 0],
                            },
                        },
                        underReview: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$applicationStatus", "under_review"] },
                                    1,
                                    0,
                                ],
                            },
                        },
                        accepted: {
                            $sum: {
                                $cond: [{ $eq: ["$applicationStatus", "accepted"] }, 1, 0],
                            },
                        },
                        rejected: {
                            $sum: {
                                $cond: [{ $eq: ["$applicationStatus", "rejected"] }, 1, 0],
                            },
                        },
                    },
                },
            ])
            .toArray();

        // Get payment statistics
        const paymentStats = await payments
            .aggregate([
                {
                    $group: {
                        _id: null,
                        total: { $sum: 1 },
                        totalAmount: { $sum: "$amount" },
                        paid: {
                            $sum: {
                                $cond: [{ $eq: ["$status", "success"] }, 1, 0],
                            },
                        },
                        pending: {
                            $sum: {
                                $cond: [{ $eq: ["$status", "pending"] }, 1, 0],
                            },
                        },
                        failed: {
                            $sum: {
                                $cond: [{ $eq: ["$status", "failed"] }, 1, 0],
                            },
                        },
                        paidAmount: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$status", "success"] },
                                    "$amount",
                                    0,
                                ],
                            },
                        },
                    },
                },
            ])
            .toArray();

        // Get admin count
        const adminCount = await users.countDocuments({
            role: { $in: ["admin", "super_admin"] },
        });

        // Get total users
        const totalUsers = await users.countDocuments();

        // Get applications by applicant type
        const applicationsByType = await applications
            .aggregate([
                {
                    $group: {
                        _id: "$applicantType",
                        count: { $sum: 1 },
                    },
                },
            ])
            .toArray();

        // Get applications by programme
        const applicationsByProgramme = await applications
            .aggregate([
                {
                    $match: {
                        "programmeChoices.firstChoice.code": { $exists: true },
                    },
                },
                {
                    $group: {
                        _id: "$programmeChoices.firstChoice.code",
                        count: { $sum: 1 },
                    },
                },
                { $sort: { count: -1 } },
                { $limit: 10 },
            ])
            .toArray();

        // Get recent applications (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const recentApplications = await applications
            .countDocuments({
                createdAt: { $gte: sevenDaysAgo },
            });

        // Get monthly application trends (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyTrends = await applications
            .aggregate([
                {
                    $match: {
                        createdAt: { $gte: sixMonthsAgo },
                    },
                },
                {
                    $group: {
                        _id: {
                            year: { $year: "$createdAt" },
                            month: { $month: "$createdAt" },
                        },
                        count: { $sum: 1 },
                    },
                },
                { $sort: { "_id.year": 1, "_id.month": 1 } },
            ])
            .toArray();

        // Get payment methods breakdown
        const paymentMethods = await payments
            .aggregate([
                {
                    $match: { status: "success" },
                },
                {
                    $group: {
                        _id: "$currency",
                        count: { $sum: 1 },
                        totalAmount: { $sum: "$amount" },
                    },
                },
            ])
            .toArray();

        // Get today's stats
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const todayApplications = await applications.countDocuments({
            createdAt: { $gte: today, $lt: tomorrow },
        });

        const todayPayments = await payments.countDocuments({
            createdAt: { $gte: today, $lt: tomorrow },
            status: "success",
        });

        const todayPaymentAmount = await payments
            .aggregate([
                {
                    $match: {
                        createdAt: { $gte: today, $lt: tomorrow },
                        status: "success",
                    },
                },
                {
                    $group: {
                        _id: null,
                        total: { $sum: "$amount" },
                    },
                },
            ])
            .toArray();

        // Compile all stats
        const stats = {
            applications: {
                total: applicationStats[0]?.total || 0,
                drafts: applicationStats[0]?.drafts || 0,
                submitted: applicationStats[0]?.submitted || 0,
                underReview: applicationStats[0]?.underReview || 0,
                accepted: applicationStats[0]?.accepted || 0,
                rejected: applicationStats[0]?.rejected || 0,
                recent: recentApplications,
                today: todayApplications,
            },
            payments: {
                total: paymentStats[0]?.total || 0,
                totalAmount: paymentStats[0]?.totalAmount || 0,
                paid: paymentStats[0]?.paid || 0,
                pending: paymentStats[0]?.pending || 0,
                failed: paymentStats[0]?.failed || 0,
                paidAmount: paymentStats[0]?.paidAmount || 0,
                today: todayPayments,
                todayAmount: todayPaymentAmount[0]?.total || 0,
                methods: paymentMethods,
            },
            users: {
                total: totalUsers,
                admins: adminCount,
            },
            applicationsByType: applicationsByType.reduce(
                (acc: any, curr: any) => {
                    acc[curr._id || "unknown"] = curr.count;
                    return acc;
                },
                {} as Record<string, number>
            ),
            applicationsByProgramme: applicationsByProgramme.map((item: any) => ({
                programme: item._id,
                count: item.count,
            })),
            monthlyTrends: monthlyTrends.map((item: any) => ({
                year: item._id.year,
                month: item._id.month,
                count: item.count,
            })),
        };

        return NextResponse.json({
            success: true,
            stats,
        });
    } catch (error) {
        console.error("Error fetching admin stats:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch statistics" },
            { status: 500 }
        );
    }
}