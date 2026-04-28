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

export async function authenticateAdmin(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session?.user) {
      return {
        admin: null,
        error: NextResponse.json(
          { success: false, message: "Unauthorized - Please sign in" },
          { status: 401 }
        ),
      };
    }

    const userRole = session.user.role || "user";

    if (userRole !== "admin" && userRole !== "super_admin") {
      return {
        admin: null,
        error: NextResponse.json(
          { success: false, message: "Forbidden - Admin access required" },
          { status: 403 }
        ),
      };
    }

    return {
      admin: {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        role: userRole,
      },
      error: null,
    };
  } catch (error) {
    console.error("Auth error:", error);
    return {
      admin: null,
      error: NextResponse.json(
        { success: false, message: "Authentication failed" },
        { status: 500 }
      ),
    };
  }
}

export function requireSuperAdmin() {
  return async function (req: NextRequest) {
    const { admin, error } = await authenticateAdmin(req);

    if (error) return { admin, error };

    if (admin?.role !== "super_admin") {
      return {
        admin,
        error: NextResponse.json(
          { success: false, message: "Super admin access required" },
          { status: 403 }
        ),
      };
    }

    return { admin, error: null };
  };
}