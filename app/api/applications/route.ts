import { NextRequest, NextResponse } from 'next/server';
import { db as database } from '@/lib/db';
import { authenticate } from '../middleware/betterAuth';


export async function GET(req: NextRequest) {
    try {
        const { user, error } = await authenticate(req);
        if (error) return error;
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const applications = database.collection('applications');

        // Get query parameters
        const { searchParams } = new URL(req.url);
        const status = searchParams.get('status');
        const paymentStatus = searchParams.get('paymentStatus');
        const applicantType = searchParams.get('applicantType');
        const search = searchParams.get('search');
        const sortField = searchParams.get('sortField') || 'createdAt';
        const sortDirection = searchParams.get('sortDirection') || 'desc';
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '50');

        // Build filter query
        const filter: any = { userId: user.id };

        // Filter by application status
        if (status && status !== 'all') {
            filter.applicationStatus = status;
        }

        // Filter by payment status
        if (paymentStatus && paymentStatus !== 'all') {
            filter.paymentStatus = paymentStatus;
        }

        // Filter by applicant type
        if (applicantType && applicantType !== 'all') {
            filter.applicantType = applicantType;
        }

        // Search across multiple fields
        if (search && search.trim()) {
            const searchRegex = { $regex: search, $options: 'i' };
            filter.$or = [
                { applicationNumber: searchRegex },
                { 'personalDetails.firstName': searchRegex },
                { 'personalDetails.surname': searchRegex },
                { 'personalDetails.email': searchRegex },
                { 'programmeChoices.firstChoice.name': searchRegex },
                { 'programmeChoices.firstChoice.code': searchRegex },
                { applicantType: searchRegex },
            ];
        }

        // Build sort object
        const sortObj: any = {};
        sortObj[sortField] = sortDirection === 'asc' ? 1 : -1;

        // Calculate pagination
        const skip = (page - 1) * limit;

        // Get total count for pagination
        const totalCount = await applications.countDocuments(filter);

        // Fetch applications with filters, sorting, and pagination
        const applicationsList = await applications
            .find(filter)
            .sort(sortObj)
            .skip(skip)
            .limit(limit)
            .toArray();

        // Get statistics
        const stats = await applications.aggregate([
            { $match: { userId: user.id } },
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    drafts: {
                        $sum: {
                            $cond: [{ $eq: ['$applicationStatus', 'draft'] }, 1, 0]
                        }
                    },
                    submitted: {
                        $sum: {
                            $cond: [{ $eq: ['$applicationStatus', 'submitted'] }, 1, 0]
                        }
                    },
                    underReview: {
                        $sum: {
                            $cond: [{ $eq: ['$applicationStatus', 'under_review'] }, 1, 0]
                        }
                    },
                    accepted: {
                        $sum: {
                            $cond: [{ $eq: ['$applicationStatus', 'accepted'] }, 1, 0]
                        }
                    },
                    rejected: {
                        $sum: {
                            $cond: [{ $eq: ['$applicationStatus', 'rejected'] }, 1, 0]
                        }
                    },
                    paidPayments: {
                        $sum: {
                            $cond: [{ $eq: ['$paymentStatus', 'paid'] }, 1, 0]
                        }
                    },
                    pendingPayments: {
                        $sum: {
                            $cond: [{ $eq: ['$paymentStatus', 'pending'] }, 1, 0]
                        }
                    },
                    failedPayments: {
                        $sum: {
                            $cond: [{ $eq: ['$paymentStatus', 'failed'] }, 1, 0]
                        }
                    },
                }
            }
        ]).toArray();

        const applicationStats = stats[0] || {
            total: 0,
            drafts: 0,
            submitted: 0,
            underReview: 0,
            accepted: 0,
            rejected: 0,
            paidPayments: 0,
            pendingPayments: 0,
            failedPayments: 0,
        };

        return NextResponse.json({
            applications: applicationsList,
            stats: applicationStats,
            pagination: {
                page,
                limit,
                total: totalCount,
                totalPages: Math.ceil(totalCount / limit),
                hasMore: skip + applicationsList.length < totalCount,
            },
        });
    } catch (error) {
        console.error('Error fetching applications:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        const { user, error } = await authenticate(req);
        if (error) return error;
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const applications = await database.collection('applications');

        // Check if user already has a draft application
        const existingDraft = await applications.findOne({
            userId: user.id,
            applicationStatus: 'draft',
        });

        if (existingDraft) {
            return NextResponse.json(
                {
                    error: 'You already have a draft application',
                    application: existingDraft
                },
                { status: 409 }
            );
        }

        const newApplication = {
            userId: user.id,
            personalDetails: {},
            parentDetails: {},
            education: {},
            programmeChoices: {},
            declaration: {},
            applicationStatus: body.applicationStatus || 'draft',
            stage: body.stage || 0,
            lastUpdatedStage: 0,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const result = await applications.insertOne(newApplication);
        const application = await applications.findOne({ _id: result.insertedId });

        return NextResponse.json(
            { success: true, application },
            { status: 201 }
        );
    } catch (error) {
        console.error('Error creating application:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}