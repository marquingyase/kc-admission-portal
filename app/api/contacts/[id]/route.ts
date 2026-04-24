import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { db as database } from '@/lib/db';
import { authenticate } from '../../middleware/betterAuth';

// GET single contact
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { user, error } = await authenticate(request);
        if (error) return error;

        const { id } = await params;

        if (!ObjectId.isValid(id)) {
            return NextResponse.json(
                { error: 'Invalid contact ID' },
                { status: 400 }
            );
        }

        const contactsCollection = database.collection('contacts');

        const contact = await contactsCollection.findOne({
            _id: new ObjectId(id),
            createdBy: new ObjectId(user.id), // Changed to string comparison
        });

        if (!contact) {
            return NextResponse.json(
                { error: 'Contact not found' },
                { status: 404 }
            );
        }

        // Convert ObjectId to string for serialization
        const serializedContact = {
            ...contact,
            _id: contact._id.toString(),
            id: contact._id.toString(),
            lastContactDate: contact.lastContactDate?.toISOString(),
        };

        return NextResponse.json(serializedContact);

    } catch (error) {
        console.error('Failed to fetch contact:', error);
        return NextResponse.json(
            { error: 'Failed to fetch contact' },
            { status: 500 }
        );
    }
}

// UPDATE contact
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { user, error } = await authenticate(request);
        if (error) return error;


        const { id } = await params;
        const body = await request.json();


        if (!ObjectId.isValid(id)) {
            return NextResponse.json(
                { error: 'Invalid contact ID' },
                { status: 400 }
            );
        }

        // Validation
        if (!body.name || !body.email || !body.phone) {
            return NextResponse.json(
                { error: 'Name, email, and phone are required' },
                { status: 400 }
            );
        }

        const contactsCollection = database.collection('contacts');

        // Check if email already exists for another contact
        const existingContact = await contactsCollection.findOne({
            email: body.email,
            _id: { $ne: new ObjectId(id) },
            createdBy: new ObjectId(user.id), // Changed to string comparison
        });

        if (existingContact) {
            return NextResponse.json(
                { error: 'Contact with this email already exists' },
                { status: 409 }
            );
        }

        // Update contact
        const updateData = {
            name: body.name,
            company: body.company || '',
            email: body.email,
            phone: body.phone,
            status: body.status || 'Prospect',
            lastContact: body.lastContact || 'Just now',
            lastContactDate: new Date(),
            updatedAt: new Date(),
        };

        const result = await contactsCollection.updateOne(
            { _id: new ObjectId(id) },
            { $set: updateData }
        );

        if (result.matchedCount === 0) {
            return NextResponse.json(
                { error: 'Contact not found' },
                { status: 404 }
            );
        }

        // Fetch updated contact
        const updatedContact = await contactsCollection.findOne({
            _id: new ObjectId(id),
        });

        const serializedContact = {
            ...updatedContact,
            _id: updatedContact!._id.toString(),
            id: updatedContact!._id.toString(),
        };

        return NextResponse.json({
            message: 'Contact updated successfully',
            contact: serializedContact,
        });
    } catch (error) {
        console.error('Error updating contact:', error);
        return NextResponse.json(
            { error: 'Failed to update contact' },
            { status: 500 }
        );
    }
}

// DELETE contact
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { user, error } = await authenticate(request);
        if (error) return error;

        const { id } = await params;

        if (!ObjectId.isValid(id)) {
            return NextResponse.json(
                { error: 'Invalid contact ID' },
                { status: 400 }
            );
        }


        const contactsCollection = database.collection('contacts');

        const result = await contactsCollection.deleteOne({
            _id: new ObjectId(id),
            createdBy: new ObjectId(user.id), // Changed to string comparison
        });

        if (result.deletedCount === 0) {
            return NextResponse.json(
                { error: 'Contact not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: 'Contact deleted successfully!',
        });
    } catch (error) {
        console.error('Error deleting contact:', error);
        return NextResponse.json(
            { error: 'Failed to delete contact' },
            { status: 500 }
        );
    }
}