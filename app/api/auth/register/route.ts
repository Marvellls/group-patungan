import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';
import { mockDb } from '@/lib/mockDb';

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = mockDb.users.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate unique ID (6 characters, uppercase)
    let uniqueId = nanoid(6).toUpperCase();
    
    // Ensure uniqueId is unique
    let existingId = mockDb.users.findOne({ uniqueId });
    while (existingId) {
      uniqueId = nanoid(6).toUpperCase();
      existingId = mockDb.users.findOne({ uniqueId });
    }

    // Create user
    const user = mockDb.users.create({
      email,
      password: hashedPassword,
      name,
      uniqueId,
    });

    return NextResponse.json(
      {
        message: 'User registered successfully',
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          uniqueId: user.uniqueId,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Failed to register user' },
      { status: 500 }
    );
  }
}
