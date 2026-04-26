import { NextRequest, NextResponse } from 'next/server';
import { db as database } from '@/lib/db';
import { authenticate } from '../middleware/betterAuth';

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

export async function GET(req: NextRequest) {
    try {
        const { user, error } = await authenticate(req);
        if (error) return error;
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const applications = await database
            .collection('applications')
            .find({ userId: user.id })
            .sort({ createdAt: -1 })
            .toArray();

        return NextResponse.json({ applications });
    } catch (error) {
        console.error('Error fetching applications:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}