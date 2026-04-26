import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { authenticate } from "../../middleware/betterAuth";
import { db as database } from "@/lib/db";

export async function POST(req: NextRequest) {
    try {
        const { user, error } = await authenticate(req);
        if (error) return error;
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { applicantType, email, name } = await req.json();

        if (!applicantType || !["ghanaian", "foreign"].includes(applicantType)) {
            return NextResponse.json(
                { error: "Invalid applicant type" },
                { status: 400 }
            );
        }

        // Define payment amounts based on applicant type
        const USD_TO_GHS_RATE = 11; // Example rate

        const paymentConfig = {
            ghanaian: {
                amount: 200,
                currency: "GHS",
                description: "Ghanaian Applicant Fee",
            },
            foreign: {
                // Convert $100 to GHS because your account is GHS-only
                amount: 100 * USD_TO_GHS_RATE,
                currency: "GHS",
                description: "Foreign Applicant Fee (USD 100 equivalent)",
            },
        };

        const config = paymentConfig[applicantType as keyof typeof paymentConfig];
        const reference = `KUC-${Date.now()}-${uuidv4().slice(0, 8)}`;

        // Initialize Paystack transaction
        const paystackResponse = await fetch(
            "https://api.paystack.co/transaction/initialize",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: email || user.email,
                    amount: config.amount * 100, // Convert to pesewas/cents
                    currency: config.currency,
                    reference,
                    metadata: {
                        userId: user.id,
                        applicantType,
                        originalCurrency: applicantType === "foreign" ? "USD" : "GHS",
                    },
                    callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/payments/callback`,
                }),
            }
        );

        const paystackData = await paystackResponse.json();

        if (!paystackData.status) {
            console.error("Paystack Error:", paystackData.message);
            return NextResponse.json(
                { error: paystackData.message || "Failed to initialize payment" },
                { status: 400 }
            );
        }

        // Create payment record in database
        const payments = database.collection("payments");

        const payment = {
            userId: user.id,
            reference,
            amount: config.amount,
            currency: config.currency,
            applicantType,
            status: "pending",
            email: email || user.email,
            name: name || user.name,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        await payments.insertOne(payment);

        return NextResponse.json({
            paymentDetails: {
                reference,
                amount: config.amount,
                currency: config.currency,
                authorizationUrl: paystackData.data.authorization_url,
                accessCode: paystackData.data.access_code,
            },
        });
    } catch (error) {
        console.error("Payment initialization error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}