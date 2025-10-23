import mongoose, { Schema, models, Document } from 'mongoose';

interface IMember {
  userId: mongoose.Types.ObjectId;
  uniqueId: string;
  name: string;
  joinedAt: Date;
}

interface IPayment {
  userId: mongoose.Types.ObjectId;
  uniqueId: string;
  amount: number;
  status: 'pending' | 'waiting' | 'confirmed'; // Red -> Yellow -> Green
  paidAt?: Date;
  confirmedAt?: Date;
}

interface IExpense {
  _id: mongoose.Types.ObjectId;
  description: string;
  totalAmount: number;
  paidBy: mongoose.Types.ObjectId;
  paidByName: string;
  paidByUniqueId: string;
  splitBetween: mongoose.Types.ObjectId[];
  amountPerPerson: number;
  payments: IPayment[];
  createdAt: Date;
}

export interface IGroup extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  createdBy: mongoose.Types.ObjectId;
  createdByName: string;
  members: IMember[];
  expenses: IExpense[];
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  uniqueId: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'waiting', 'confirmed'],
    default: 'pending',
  },
  paidAt: Date,
  confirmedAt: Date,
});

const ExpenseSchema = new Schema({
  description: {
    type: String,
    required: true,
    trim: true,
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0,
  },
  paidBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  paidByName: String,
  paidByUniqueId: String,
  splitBetween: [{
    type: Schema.Types.ObjectId,
    ref: 'User',
  }],
  amountPerPerson: {
    type: Number,
    required: true,
  },
  payments: [PaymentSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const MemberSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  uniqueId: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  joinedAt: {
    type: Date,
    default: Date.now,
  },
});

const GroupSchema = new Schema<IGroup>(
  {
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    createdByName: String,
    members: [MemberSchema],
    expenses: [ExpenseSchema],
  },
  {
    timestamps: true,
  }
);

const Group = models.Group || mongoose.model<IGroup>('Group', GroupSchema);

export default Group;
export type { IMember, IExpense, IPayment };
