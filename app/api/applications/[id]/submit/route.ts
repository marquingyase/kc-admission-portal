import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { db as database } from '@/lib/db';
import { authenticate } from '@/app/api/middleware/betterAuth';
import { Application } from '@/types';

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
const urlParams = await params;

        const { user, error } = await authenticate(req);
        if (error) return error;
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const applications = database.collection('applications');

        // Validate ObjectId
        let objectId;
        try {
            objectId = new ObjectId(urlParams.id);
        } catch (e) {
            console.error('Invalid application ID:', e);
            return NextResponse.json(
                { error: 'Invalid application ID' },
                { status: 400 }
            );
        }

        // Verify application exists and belongs to user
        const existingApp = await applications.findOne({
            _id: objectId,
            userId: user.id,
        });

        if (!existingApp) {
            return NextResponse.json(
                { error: 'Application not found' },
                { status: 404 }
            );
        }

        if (existingApp.applicationStatus === 'submitted') {
            return NextResponse.json(
                { error: 'Application already submitted' },
                { status: 400 }
            );
        }

        // Validate all required fields are present
        const validationErrors = validateApplication(body);
        if (validationErrors.length > 0) {
            return NextResponse.json(
                {
                    error: 'Application incomplete',
                    details: validationErrors
                },
                { status: 400 }
            );
        }

        // Generate application number
        const applicationNumber = await generateApplicationNumber(database, user.id);

        // Update application to submitted status
        const result = await applications.findOneAndUpdate(
            { _id: objectId, userId: user.id },
            {
                $set: {
                    ...body,
                    applicationNumber,
                    applicationStatus: 'submitted',
                    submittedAt: new Date(),
                    updatedAt: new Date(),
                    stage: 5, // Final stage
                },
            },
            { returnDocument: 'after' }
        );

        return NextResponse.json({
            success: true,
            application: result,
            message: 'Application submitted successfully',
        });
    } catch (error) {
        console.error('Error submitting application:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}

function validateApplication(data: Application): string[] {
    const errors: string[] = [];

    // Validate Personal Details
    if (!data.personalDetails?.surname) errors.push('Surname is required');
    if (!data.personalDetails?.firstName) errors.push('First name is required');
    if (!data.personalDetails?.dateOfBirth) errors.push('Date of birth is required');
    if (!data.personalDetails?.sex) errors.push('Sex is required');
    if (!data.personalDetails?.nationality) errors.push('Nationality is required');
    if (!data.personalDetails?.phone) errors.push('Phone number is required');
    if (!data.personalDetails?.email) errors.push('Email is required');

    // Validate Parent Details
    if (!data.parentDetails?.name) errors.push("Parent/Guardian name is required");
    if (!data.parentDetails?.phone) errors.push("Parent/Guardian phone is required");
    if (!data.parentDetails?.relationship) errors.push("Relationship is required");

    // Validate Education
    if (!data.education?.modeOfApplication) errors.push('Mode of application is required');
    if (!data.education?.examDetails) errors.push('Exam details are required');

    // Validate Programme Choices
    if (!data.programmeChoices?.firstChoice?.code) errors.push('First choice programme is required');

    // Validate Declaration
    if (!data.declaration?.agreed) errors.push('You must agree to the declaration');
    if (!data.declaration?.signatureDate) errors.push('Signature date is required');
    if (!data.declaration?.corroboratorName) errors.push('Corroborator name is required');

    return errors;
}

async function generateApplicationNumber(db: typeof database, userId: string): Promise<string> {
    const year = new Date().getFullYear().toString().slice(-2);
    const count = await db
        .collection('applications')
        .countDocuments({ applicationStatus: 'submitted' });

    const sequence = (count + 1).toString().padStart(4, '0');
    return `KUC${year}${sequence}`;
}