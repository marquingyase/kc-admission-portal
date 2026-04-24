import { NextRequest, NextResponse } from 'next/server';
import { db as database } from '@/lib/db';
import { authenticate } from '../middleware/betterAuth';
import { ObjectId } from 'mongodb';

export async function GET(request: NextRequest) {
  try {

    // Use BetterAuth authentication
    const { user, error } = await authenticate(request);
    if (error) return error;

    const contactsCollection = database.collection('contacts');

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || '';
    const filter = searchParams.get('filter') || 'All Contacts';

    // Build query - Only show contacts created by current user
    let query: { createdBy: ObjectId, $and?: Array<{ $or?: Array<{ [key: string]: { $regex: string, $options: string } }> }> } = { createdBy: new ObjectId(user.id) }; // BetterAuth uses string IDs

    // Add search criteria
    if (search) {
      query = {
        createdBy: new ObjectId(user.id),
        $and: [
          {
            $or: [
              { name: { $regex: search, $options: 'i' } },
              { company: { $regex: search, $options: 'i' } },
              { email: { $regex: search, $options: 'i' } },
            ],
          },
        ],
      };
    }

    // Build query based on filter
    let filterQuery = {};
    switch (filter) {
      case 'Favorites':
        filterQuery = { status: 'Loyal Customer' };
        break;
      case 'Recently Added':
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        filterQuery = { createdAt: { $gte: oneWeekAgo } };
        break;
      case 'Prospects':
        filterQuery = { status: 'Prospect' };
        break;
      case 'Customers':
        filterQuery = { status: { $in: ['Loyal Customer', 'Returning Customer', 'New Customer'] } };
        break;
      default:
        filterQuery = {};
    }

    // Combine queries
    const finalQuery = { ...query, ...filterQuery };

    const contacts = await contactsCollection
      .find(finalQuery)
      .sort({ createdAt: -1 })
      .toArray();

    // Convert ObjectId to string for serialization
    const serializedContacts = contacts.map(contact => ({
      ...contact,
      _id: contact._id.toString(),
      id: contact._id.toString(),
    }));

    return NextResponse.json({
      contacts: serializedContacts,
      total: serializedContacts.length,
    });
  } catch (error) {
    console.error('Failed to fetch contacts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contacts' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {

    const { user, error } = await authenticate(request);
    if (error) return error;

    const body = await request.json();

    // Validation
    if (!body.name || !body.email || !body.phone) {
      return NextResponse.json(
        { error: 'Name, email, and phone are required' },
        { status: 400 }
      );
    }

    // Check if email already exists
    const contactsCollection = database.collection('contacts');

    const existingContact = await contactsCollection.findOne({
      email: body.email,
      createdBy: new ObjectId(user.id), // BetterAuth uses string IDs
    });

    if (existingContact) {
      return NextResponse.json(
        { error: 'Contact with this email already exists' },
        { status: 409 }
      );
    }

    // Create new contact
    const newContact = {
      name: body.name,
      company: body.company || '',
      email: body.email,
      phone: body.phone,
      status: body.status || 'Prospect',
      lastContact: 'Just now',
      lastContactDate: new Date(),
      createdBy: new ObjectId(user.id),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await contactsCollection.insertOne(newContact);

    const createdContact = {
      ...newContact,
      _id: result.insertedId.toString(),
      id: result.insertedId.toString(),
    };

    return NextResponse.json(
      {
        message: 'Contact added successfully!',
        contact: createdContact
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error adding contact:', error);
    return NextResponse.json(
      { error: 'Failed to add contact' },
      { status: 500 }
    );
  }
}