# GrupPatungan 💰

> **Status: Project masih dalam pengembangan (on progress). Fitur dan tampilan dapat berubah sewaktu-waktu.**

**Split expenses with friends easily using QRIS payments**

A modern web application for managing shared expenses within groups, with integrated QRIS payment system.

## 🚀 Features

### Stage 1: Account Setup
- User registration with automatic unique ID generation (6 characters)
- Secure password authentication
- QRIS QR code upload for receiving payments

### Stage 2: Group Management  
- Create multiple expense groups
- Invite friends using their unique IDs
- View all group members

### Stage 3: Expense Tracking
- Add expenses with automatic split calculation
- Track who paid and who owes
- View expense history per group

### Stage 4: QRIS Payment
- View payer's QRIS QR code directly in app
- Scan and pay instantly
- Mark payment as sent

### Stage 5: Payment Confirmation
- Three-state payment status:
  - 🔴 **Pending** - Not paid yet
  - 🟡 **Waiting** - Payment sent, awaiting confirmation
  - 🟢 **Confirmed** - Payment confirmed by payer

## 🛠️ Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: MongoDB with Mongoose
- **Authentication**: NextAuth.js
- **ID Generation**: nanoid

## 📦 Installation

```bash
npm install --legacy-peer-deps
cp .env.example .env.local
# Edit .env.local with your values
npm run dev
```

## 🗂️ Project Structure

```
app/
├── api/auth/          # Authentication endpoints
├── auth/              # Login/Register pages
├── dashboard/         # Main app (TODO)
└── groups/            # Group management (TODO)

models/
├── User.ts            # User schema with uniqueId
└── Group.ts           # Group & Expense schemas

lib/
├── auth.ts            # NextAuth config
└── mongodb.ts         # Database connection
```

## 🚧 Status

✅ **Completed:**
- Authentication system (register/login)
- Database models (User, Group, Expense)
- Landing page with features showcase
- MongoDB integration
- Environment configuration

🔄 **In Progress:**
- Dashboard implementation
- Group creation & management
- Expense tracking
- QRIS upload & display
- Payment confirmation workflow

## 📄 License

MIT License
