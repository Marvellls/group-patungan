import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { mockDb } from '@/lib/mockDb';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const groupId = params.id;
    const { description, totalAmount, paidBy, splitBetween } = await request.json();

    // Validation
    if (!description || !totalAmount || !paidBy || !splitBetween || splitBetween.length === 0) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Find group
    const group = mockDb.groups.findById(groupId);
    if (!group) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }

    // Get user
    const user = mockDb.users.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if user is a member
    const isMember = group.members.some((m: any) => m.userId === user._id);
    if (!isMember) {
      return NextResponse.json({ error: 'Not a member of this group' }, { status: 403 });
    }

    // Validate paidBy user exists in group
    const payer = group.members.find((m: any) => m.userId === paidBy);
    if (!payer) {
      return NextResponse.json({ error: 'Payer not found in group' }, { status: 400 });
    }

    // Validate all splitBetween users exist in group
    const allMembersValid = splitBetween.every((userId: string) =>
      group.members.some((m: any) => m.userId === userId)
    );
    if (!allMembersValid) {
      return NextResponse.json({ error: 'Invalid members in split list' }, { status: 400 });
    }

    // Calculate amount per person
    const amountPerPerson = totalAmount / splitBetween.length;

    // Create payments array
    const payments = splitBetween.map((userId: string) => {
      const member = group.members.find((m: any) => m.userId === userId);
      return {
        userId,
        userName: member?.name || 'Unknown',
        amount: amountPerPerson,
        status: userId === paidBy ? 'confirmed' : 'pending', // Payer automatically confirmed
        paidAt: userId === paidBy ? new Date() : undefined,
        confirmedAt: userId === paidBy ? new Date() : undefined,
      };
    });

    // Create expense object
    const newExpense = {
      _id: `exp_${Date.now()}`,
      description,
      totalAmount,
      paidBy,
      paidByName: payer.name,
      splitBetween,
      amountPerPerson,
      payments,
      createdAt: new Date(),
    };

    // Add expense to group
    if (!group.expenses) {
      group.expenses = [];
    }
    group.expenses.push(newExpense);

    return NextResponse.json({
      message: 'Expense added successfully',
      expense: newExpense,
    });
  } catch (error) {
    console.error('Error creating expense:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
