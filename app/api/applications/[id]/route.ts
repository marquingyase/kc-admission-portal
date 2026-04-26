import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { authenticate } from '../../middleware/betterAuth';
import { db as database } from '@/lib/db';

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const urlParams = await params;

    try {
        const { user, error } = await authenticate(req);
        if (error) return error;
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        
        const applications = await database.collection('applications');

        let application;
        try {
            application = await applications.findOne({
                _id: new ObjectId(urlParams.id),
                userId: user.id,
            });
        } catch (e) {
            console.error('Invalid application ID:', e);
            return NextResponse.json(
                { error: 'Invalid application ID' },
                { status: 400 }
            );
        }

        if (!application) {
            return NextResponse.json(
                { error: 'Application not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ application });
    } catch (error) {
        console.error('Error fetching application:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}

export async function PATCH(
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
        const applications = await database.collection('applications');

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

        // Don't allow updating submitted applications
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
                { error: 'Cannot modify a submitted application' },
                { status: 400 }
            );
        }

        // Remove fields that shouldn't be directly updated
        const { _id, userId, createdAt, ...updateData } = body;

        const result = await applications.findOneAndUpdate(
            { _id: objectId, userId: user.id },
            {
                $set: {
                    ...updateData,
                    updatedAt: new Date(),
                },
            },
            { returnDocument: 'after' }
        );

        return NextResponse.json({
            success: true,
            application: result,
        });
    } catch (error) {
        console.error('Error updating application:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}