import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

export async function authenticate(request: NextRequest) {
  try {
    // Get session from BetterAuth
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session || !session.user || !session.user.id) {
      return { 
        user: null, 
        error: NextResponse.json(
          { error: 'Unauthorized' },
          { status: 401 }
        )
      };
    }

    return { 
      user: { 
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        phoneNumber: session.user.phoneNumber
      }, 
      error: null 
    };
  } catch (error) {
    console.error('Auth error:', error);
    return { 
      user: null, 
      error: NextResponse.json(
        { error: 'Authentication failed' },
        { status: 401 }
      )
    };
  }
}