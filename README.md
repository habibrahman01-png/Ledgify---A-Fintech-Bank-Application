# Ledgify - A Fintech Bank Application

Ledgify is a modern financial SaaS platform that connects to multiple bank accounts, displays transactions in real-time, allows users to transfer money to other platform users, and helps manage finances altogether.

## ⚙️ Tech Stack

- **Framework**: Next.js 14
- **Language**: TypeScript
- **Database / Auth**: Appwrite
- **Banking API**: Plaid
- **Payment API**: Dwolla
- **Form Management**: React Hook Form, Zod
- **Styling**: Tailwind CSS
- **Data Visualization**: Chart.js

## 🔋 Features

- 👉 **Authentication**: Secure SSR authentication with validation and session management.
- 👉 **Connect Banks**: Link multiple bank accounts securely using the Plaid link flow.
- 👉 **Dashboard**: Overview of total balance across connected banks, recent transactions, and spending categories.
- 👉 **My Banks**: View and manage all linked bank accounts, balances, and details.
- 👉 **Transaction History**: View, filter, and paginate transaction history for each bank.
- 👉 **Funds Transfer**: Securely transfer funds between users via Dwolla.

## 🤸 Quick Start

### 1. Clone the project and navigate to the directory
```bash
git clone <your-repository-url>
cd banking-main
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup environment variables
Create a `.env` file in the root of the project and fill in the following configurations:

```env
# NEXT
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# APPWRITE
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
NEXT_PUBLIC_APPWRITE_PROJECT=
APPWRITE_DATABASE_ID=
APPWRITE_USER_COLLECTION_ID=
APPWRITE_ITEM_COLLECTION_ID=
APPWRITE_BANK_COLLECTION_ID=
APPWRITE_TRANSACTION_COLLECTION_ID=
NEXT_APPWRITE_KEY=

# PLAID
PLAID_CLIENT_ID=
PLAID_SECRET=
PLAID_ENV=sandbox
PLAID_PRODUCTS=auth,transactions,identity
PLAID_COUNTRY_CODES=US,CA

# DWOLLA
DWOLLA_KEY=
DWOLLA_SECRET=
DWOLLA_BASE_URL=https://api-sandbox.dwolla.com
DWOLLA_ENV=sandbox
```

### 4. Run the project locally
```bash
npm run dev
```

The application will be running at [http://localhost:3000](http://localhost:3000).
