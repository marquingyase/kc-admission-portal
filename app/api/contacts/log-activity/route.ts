import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { db as client } from '@/lib/db';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { contactId, activityType, timestamp } = body;

        if (!contactId || !activityType) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        const activitiesCollection = client.collection('contact-activities');

        // Log the activity
        const activity = {
            contactId: new ObjectId(contactId),
            activityType,
            timestamp: timestamp || new Date().toISOString(),
            createdAt: new Date(),
        };

        await activitiesCollection.insertOne(activity);

        return NextResponse.json({
            success: true,
            message: 'Activity logged successfully',
        });
    } catch (error) {
        console.error('Error logging activity:', error);
        return NextResponse.json(
            { error: 'Failed to log activity' },
            { status: 500 }
        );
    }
}