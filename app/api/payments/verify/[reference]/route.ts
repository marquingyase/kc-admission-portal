import { NextRequest, NextResponse } from "next/server";
import { db as database } from "@/lib/db";
import { authenticate } from "@/app/api/middleware/betterAuth";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ reference: string }> }
) {
    try {

        const urlParams = await params

        const { user, error } = await authenticate(req);
        if (error) return error;
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }


        const payments = database.collection("payments");
        const applications = database.collection("applications");

        // Find the payment record
        const payment = await payments.findOne({
            reference: urlParams.reference,
            userId: user.id,
        });

        if (!payment) {
            return NextResponse.json(
                { error: "Payment not found" },
                { status: 404 }
            );
        }

        if (payment.status === "success") {
            return NextResponse.json({
                status: "success",
                applicationId: payment.applicationId,
            });
        }

        // Verify with Paystack
        const paystackResponse = await fetch(
            `https://api.paystack.co/transaction/verify/${urlParams.reference}`,
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
                },
            }
        );

        const paystackData = await paystackResponse.json();

        if (
            paystackData.status &&
            paystackData.data.status === "success"
        ) {
            // Update payment status
            await payments.updateOne(
                { reference: urlParams.reference },
                {
                    $set: {
                        status: "success",
                        paystackResponse: paystackData.data,
                        updatedAt: new Date(),
                    },
                }
            );

            // Check if user already has an application with this payment reference
            const existingApplication = await applications.findOne({
                userId: user.id,
                paymentReference: urlParams.reference,
            });

            let applicationId: string;

            if (existingApplication) {
                applicationId = existingApplication._id.toString();
            } else {
                // Create new application
                const applicationNumber = await generateApplicationNumber(
                    database,
                    payment.applicantType
                );

                const newApplication = {
                    userId: user.id,
                    applicationNumber,
                    applicantType: payment.applicantType,
                    paymentReference: urlParams.reference,
                    applicationStatus: "draft",
                    stage: 0,
                    lastUpdatedStage: 0,
                    paymentStatus: "paid",
                    paymentAmount: payment.amount,
                    paymentCurrency: payment.currency,
                    personalDetails: {},
                    parentDetails: {},
                    education: {},
                    programmeChoices: {},
                    declaration: {},
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };

                const result = await applications.insertOne(newApplication);
                applicationId = result.insertedId.toString();

                // Update payment with application ID
                await payments.updateOne(
                    { reference: urlParams.reference },
                    {
                        $set: {
                            applicationId,
                            updatedAt: new Date(),
                        },
                    }
                );
            }

            return NextResponse.json({
                status: "success",
                applicationId,
                message: "Payment verified and application created successfully",
            });
        } else {
            // Payment failed
            await payments.updateOne(
                { reference: urlParams.reference },
                {
                    $set: {
                        status: "failed",
                        paystackResponse: paystackData.data,
                        updatedAt: new Date(),
                    },
                }
            );

            return NextResponse.json(
                {
                    status: "failed",
                    error: "Payment verification failed",
                },
                { status: 400 }
            );
        }
    } catch (error) {
        console.error("Payment verification error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}

async function generateApplicationNumber(
    db: typeof database,
    applicantType: string
): Promise<string> {
    const year = new Date().getFullYear().toString().slice(-2);
    const prefix = applicantType === "foreign" ? "F" : "G";

    const count = await db
        .collection("applications")
        .countDocuments({ applicantType });

    const sequence = (count + 1).toString().padStart(4, "0");
    return `KUC${year}${prefix}${sequence}`;
}