'use client';

import { useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';

interface Member {
  userId: string;
  uniqueId: string;
  name: string;
  joinedAt: Date;
}

interface Payment {
  userId: string;
  userName: string;
  amount: number;
  status: 'pending' | 'waiting' | 'confirmed';
  paidAt?: Date;
  confirmedAt?: Date;
}

interface Expense {
  _id: string;
  description: string;
  totalAmount: number;
  paidBy: string;
  paidByName: string;
  splitBetween: string[];
  amountPerPerson: number;
  payments: Payment[];
  createdAt: Date;
}

interface Group {
  _id: string;
  name: string;
  members: Member[];
  createdBy: string;
  expenses?: Expense[];
}

export default function GroupDetailPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const params = useParams();
  const groupId = params?.id as string;

  const [group, setGroup] = useState<Group | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showExpenseModal, setShowExpenseModal] = useState(false);

  // Expense form state
  const [expenseDescription, setExpenseDescription] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [paidBy, setPaidBy] = useState(''); // User ID yang nalangin
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]); // User IDs yang ikut split

  useEffect(() => {
    if (groupId) {
      fetchGroupDetails();
    }
  }, [groupId]);

  const fetchGroupDetails = async () => {
    try {
      const response = await fetch(`/api/groups/${groupId}`);
      if (response.ok) {
        const data = await response.json();
        setGroup(data.group);
      } else {
        toast.error('Failed to load group');
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Error fetching group:', error);
      toast.error('An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMemberSelection = (userId: string) => {
    setSelectedMembers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!paidBy) {
      toast.error('Please select who paid first');
      return;
    }

    if (selectedMembers.length === 0) {
      toast.error('Please select at least one person to split with');
      return;
    }

    const amount = parseFloat(totalAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    try {
      const response = await fetch(`/api/groups/${groupId}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: expenseDescription,
          totalAmount: amount,
          paidBy,
          splitBetween: selectedMembers,
        }),
      });

      if (response.ok) {
        toast.success('Expense added successfully!');
        setShowExpenseModal(false);
        resetForm();
        fetchGroupDetails();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to add expense');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const resetForm = () => {
    setExpenseDescription('');
    setTotalAmount('');
    setPaidBy('');
    setSelectedMembers([]);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading group...</p>
        </div>
      </div>
    );
  }

  if (!group) {
    return null;
  }

  const amountPerPerson = totalAmount && selectedMembers.length > 0
    ? (parseFloat(totalAmount) / selectedMembers.length).toFixed(2)
    : '0';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 shadow dark:shadow-gray-800/50 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <Link href="/dashboard" className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Back to Dashboard</span>
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white transition-colors">{group.name}</h1>
            <div className="w-32"></div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-3 gap-6">
          {/* Members Card */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow dark:shadow-gray-800/50 p-6 border border-transparent dark:border-gray-800 transition-colors duration-300">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 transition-colors">Members ({group.members.length})</h3>
            <div className="space-y-3">
              {group.members.map((member) => (
                <div key={member.userId} className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg transition-colors duration-300">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">{member.name.charAt(0).toUpperCase()}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white transition-colors">{member.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-mono transition-colors">{member.uniqueId}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Expenses List */}
          <div className="md:col-span-2">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow dark:shadow-gray-800/50 p-6 border border-transparent dark:border-gray-800 transition-colors duration-300">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white transition-colors">Expenses</h3>
                <button
                  onClick={() => setShowExpenseModal(true)}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition flex items-center space-x-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span>Add Expense</span>
                </button>
              </div>

              {!group.expenses || group.expenses.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p>No expenses yet</p>
                  <p className="text-sm mt-2">Click "Add Expense" to start tracking</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {group.expenses.map((expense: any) => (
                    <div key={expense._id} className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition">
                      {/* Expense Header */}
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="text-lg font-bold text-gray-900">{expense.description}</h4>
                          <p className="text-sm text-gray-500 mt-1">
                            Paid by <span className="font-semibold text-blue-600">{expense.paidByName}</span>
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900">
                            Rp {expense.totalAmount.toLocaleString('id-ID')}
                          </p>
                          <p className="text-sm text-gray-500">
                            {expense.splitBetween.length} people
                          </p>
                        </div>
                      </div>

                      {/* Split Info */}
                      <div className="bg-blue-50 rounded-lg p-3 mb-4">
                        <p className="text-sm text-blue-900">
                          <span className="font-semibold">Split amount:</span> Rp {expense.amountPerPerson.toLocaleString('id-ID')} per person
                        </p>
                      </div>

                      {/* Payments List */}
                      <div className="space-y-2">
                        <p className="text-sm font-semibold text-gray-700 mb-2">Payment Status:</p>
                        {expense.payments.map((payment: any) => {
                          let statusColor = 'bg-red-100 text-red-800 border-red-200';
                          let statusText = 'Pending';
                          let statusIcon = '⏳';
                          
                          if (payment.status === 'waiting') {
                            statusColor = 'bg-yellow-100 text-yellow-800 border-yellow-200';
                            statusText = 'Waiting Confirmation';
                            statusIcon = '⏰';
                          } else if (payment.status === 'confirmed') {
                            statusColor = 'bg-green-100 text-green-800 border-green-200';
                            statusText = 'Confirmed';
                            statusIcon = '✅';
                          }

                          return (
                            <div
                              key={payment.userId}
                              className={`flex items-center justify-between p-3 rounded-lg border ${statusColor}`}
                            >
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                  <span className="text-white text-sm font-bold">
                                    {payment.userName.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                                <div>
                                  <p className="font-semibold text-sm">{payment.userName}</p>
                                  <p className="text-xs opacity-75">
                                    Rp {payment.amount.toLocaleString('id-ID')}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="text-lg">{statusIcon}</span>
                                <span className="text-xs font-semibold">{statusText}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Timestamp */}
                      <div className="mt-4 pt-3 border-t border-gray-200">
                        <p className="text-xs text-gray-500">
                          Created {new Date(expense.createdAt).toLocaleString('id-ID', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Add Expense Modal */}
      {showExpenseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-gray-900 rounded-2xl p-8 max-w-2xl w-full border border-gray-700 my-8">
            <h2 className="text-2xl font-bold text-white mb-6">Add New Expense</h2>
            <form onSubmit={handleCreateExpense} className="space-y-5">
              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Description
                </label>
                <input
                  type="text"
                  value={expenseDescription}
                  onChange={(e) => setExpenseDescription(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none placeholder-gray-500"
                  placeholder="e.g., Dinner at restaurant, Movie tickets"
                />
              </div>

              {/* Total Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Total Amount
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-3 text-gray-400">Rp</span>
                  <input
                    type="number"
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    required
                    min="0"
                    step="0.01"
                    className="w-full pl-12 pr-4 py-3 bg-gray-800 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none placeholder-gray-500"
                    placeholder="100000"
                  />
                </div>
              </div>

              {/* Who Paid (Nalangin) */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Who paid first? (Nalangin)
                </label>
                <div className="space-y-2">
                  {group.members.map((member) => (
                    <label
                      key={member.userId}
                      className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition ${
                        paidBy === member.userId
                          ? 'bg-blue-900/30 border-blue-500'
                          : 'bg-gray-800 border-gray-600 hover:border-gray-500'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paidBy"
                        value={member.userId}
                        checked={paidBy === member.userId}
                        onChange={(e) => setPaidBy(e.target.value)}
                        className="mr-3"
                      />
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-bold">{member.name.charAt(0).toUpperCase()}</span>
                        </div>
                        <span className="text-white">{member.name}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Split Between */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Split between (select members)
                </label>
                <div className="space-y-2">
                  {group.members.map((member) => (
                    <label
                      key={member.userId}
                      className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition ${
                        selectedMembers.includes(member.userId)
                          ? 'bg-purple-900/30 border-purple-500'
                          : 'bg-gray-800 border-gray-600 hover:border-gray-500'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedMembers.includes(member.userId)}
                        onChange={() => toggleMemberSelection(member.userId)}
                        className="mr-3"
                      />
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-bold">{member.name.charAt(0).toUpperCase()}</span>
                          </div>
                          <span className="text-white">{member.name}</span>
                        </div>
                        {selectedMembers.includes(member.userId) && totalAmount && (
                          <span className="text-purple-400 font-semibold">
                            Rp {amountPerPerson}
                          </span>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
                {selectedMembers.length > 0 && totalAmount && (
                  <p className="text-sm text-gray-400 mt-2">
                    Each person pays: <span className="text-white font-bold">Rp {amountPerPerson}</span>
                  </p>
                )}
              </div>

              {/* Buttons */}
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowExpenseModal(false);
                    resetForm();
                  }}
                  className="flex-1 bg-gray-700 text-white py-3 rounded-lg hover:bg-gray-600 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition"
                >
                  Add Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
