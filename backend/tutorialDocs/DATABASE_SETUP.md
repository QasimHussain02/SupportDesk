# Database Setup — Simple Explanation

## What Was Done

We set up the database for your AI Customer Support Platform. Here's what happened in plain English:

### 1. Database Created
A PostgreSQL database called **`ai_customer_support`** was created on your local computer. This is where all your app's data will live.

### 2. Database Tables Created
Six tables were created automatically:

| Table | What It Stores |
|-------|---------------|
| **companies** | Your customer companies (workspaces) |
| **users** | Your support team members (admins and agents) |
| **customers** | The end customers who submit support tickets |
| **tickets** | Support tickets (the main request records) |
| **ticket_messages** | Messages and replies inside each ticket |
| **_prisma_migrations** | Internal table Prisma uses to track changes |

### 3. How Data Is Organized (Multi-Tenancy)

Every piece of data belongs to a **company**. This means:

- **Company A** can only see its own users, customers, and tickets
- **Company B** can only see its own users, customers, and tickets
- Company A cannot see or access Company B's data

Think of it like separate offices — each company has its own filing cabinet.

### 4. How Records Connect

- A **Company** has many Users, Customers, and Tickets
- A **User** (staff member) belongs to one company and can be assigned tickets
- A **Customer** belongs to one company and can have many tickets
- A **Ticket** belongs to one company, one customer, and optionally one assigned agent
- A **TicketMessage** belongs to one ticket and is written by either a user (agent) or a customer

### 5. Ticket Statuses and Priorities

**Ticket Status:**
- Open — New ticket, not yet worked on
- In Progress — An agent is working on it
- Resolved — The issue has been fixed
- Closed — The ticket is finished

**Ticket Priority:**
- Low — Not urgent
- Medium — Normal priority
- High — Important
- Urgent — Needs immediate attention

**Message Types:**
- Agent Reply — A support agent wrote this
- Customer Reply — The customer wrote this
- Internal Note — A private note only staff can see

### 6. Security

- Each company's data is kept separate at the database level
- User emails are unique (no two users can share the same email)
- Customer emails are unique per company (two different companies can have a customer with the same email)
- Passwords are stored securely (hashed, never in plain text)

### 7. Files Created or Modified

| File | What It Does |
|------|-------------|
| `backend/prisma/schema.prisma` | Defines all database tables and their relationships |
| `backend/prisma.config.ts` | Tells Prisma how to connect to your PostgreSQL database |
| `backend/prisma/migrations/20261221220854_init/migration.sql` | The actual SQL commands that created your tables |
| `backend/node_modules/@prisma/client/` | The Prisma client library (generated automatically) |

### 8. How to Use It (Next Steps)

When you're ready to write code that saves or reads data:

```typescript
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Create a company
await prisma.company.create({
  data: { name: "Acme Corp", email: "info@acme.com" }
});

// Create a user
await prisma.user.create({
  data: {
    name: "Sarah Chen",
    email: "sarah@acme.com",
    companyId: "company-uuid-here",
    role: "ADMIN"
  }
});
```

### Summary

Your database is now ready. All tables are created, the connection works, and the data is organized so each company's information stays private and separate. You can now start building the backend features that read from and write to these tables.
