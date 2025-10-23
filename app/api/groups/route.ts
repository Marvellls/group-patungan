import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { mockDb } from '@/lib/mockDb';

// GET - Fetch all groups for current user
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any).id;

    // Find groups where user is creator or member
    const groups = mockDb.groups.find({
      $or: [
        { createdBy: userId },
        { 'members.userId': userId }
      ]
    });

    return NextResponse.json({ groups }, { status: 200 });
  } catch (error) {
    console.error('Error fetching groups:', error);
    return NextResponse.json({ error: 'Failed to fetch groups' }, { status: 500 });
  }
}

// POST - Create new group
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name } = await request.json();

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Group name is required' }, { status: 400 });
    }

    const userId = (session.user as any).id;
    const user = mockDb.users.findById(userId);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Create group with creator as first member
    const group = mockDb.groups.create({
      name: name.trim(),
      createdBy: userId,
      createdByName: user.name,
      members: [
        {
          userId: user._id,
          uniqueId: user.uniqueId,
          name: user.name,
          joinedAt: new Date(),
        }
      ],
      expenses: [],
    });

    return NextResponse.json(
      { 
        message: 'Group created successfully',
        group 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating group:', error);
    return NextResponse.json({ error: 'Failed to create group' }, { status: 500 });
  }
}
