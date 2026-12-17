# AI Customer Support Management Platform

A SaaS-based AI Customer Support Management Platform built with a modern, scalable architecture.

## Technology Stack

### Frontend
- [Next.js](https://nextjs.org/) (App Router) - React framework
- [React](https://react.dev/) - UI library
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Axios](https://axios-http.com/) - HTTP client
- [TanStack Query](https://tanstack.com/query/latest) - Server state management
- [Zod](https://zod.dev/) - Schema validation
- [Lucide React](https://lucide.dev/) - Icons

### Backend
- [Node.js](https://nodejs.org/) - Runtime
- [Express.js](https://expressjs.com/) - Web framework
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [PostgreSQL](https://www.postgresql.org/) - Database
- [Prisma ORM](https://www.prisma.io/) - Database ORM
- [Zod](https://zod.dev/) - Schema validation
- [JWT](https://jwt.io/) & [bcrypt](https://github.com/dcodeIO/bcrypt.js/) - Authentication (pre-installed)
- [CORS](https://github.com/expressjs/cors) - Cross-origin resource sharing
- [dotenv](https://github.com/motdotla/dotenv) - Environment variables
- [Helmet](https://helmetjs.github.io/) - Security headers
- [Morgan](https://github.com/expressjs/morgan) - HTTP request logger

### Development Tools
- [ESLint](https://eslint.org/) - Linting
- [Prettier](https://prettier.io/) - Code formatting
- [tsx](https://github.com/esbuild-kit/tsx) - TypeScript execution
- [Nodemon](https://nodemon.io/) - File watching
- [Concurrently](https://github.com/kimmobrunfeldt/concurrently) - Run multiple commands

## Project Structure

```
ai-customer-support/
├── frontend/                 # Next.js frontend application
│   ├── app/                  # Next.js App Router pages
│   ├── components/           # React components
│   ├── features/             # Feature-based modules
│   ├── hooks/                # Custom React hooks
│   ├── lib/                  # Utility libraries
│   ├── services/             # API service layers
│   ├── types/                # TypeScript type definitions
│   ├── constants/            # Application constants
│   ├── .env.example          # Frontend environment variables example
│   ├── .eslintrc.json        # ESLint configuration
│   ├── .prettierrc           # Prettier configuration
│   ├── tsconfig.json         # TypeScript configuration
│   └── package.json
│
├── backend/                  # Express.js backend application
│   ├── src/
│   │   ├── config/           # Configuration files
│   │   ├── modules/          # Feature modules
│   │   │   ├── auth/         # Authentication module
│   │   │   ├── companies/    # Companies module
│   │   │   ├── users/        # Users module
│   │   │   ├── customers/    # Customers module
│   │   │   └── tickets/      # Tickets module
│   │   ├── middleware/       # Express middleware
│   │   ├── utils/            # Utility functions
│   │   ├── types/            # TypeScript type definitions
│   │   ├── app.ts            # Express app setup
│   │   └── server.ts         # Server entry point
│   ├── prisma/
│   │   └── schema.prisma     # Prisma database schema
│   ├── .env.example          # Backend environment variables example
│   ├── .eslintrc.json        # ESLint configuration
│   ├── .prettierrc           # Prettier configuration
│   ├── tsconfig.json         # TypeScript configuration
│   └── package.json
│
├── docs/                     # Documentation
├── .gitignore                # Root gitignore
├── .prettierrc               # Root Prettier configuration
├── package.json              # Root package.json (concurrently scripts)
└── README.md
```

## Getting Started

### Prerequisites
- Node.js >= 20
- PostgreSQL database

### Installation

1. Clone the repository
2. Install dependencies for all applications:

```bash
# From the root directory
npm install
```

This installs root dependencies and runs `postinstall` to install frontend and backend dependencies.

### Environment Setup

Copy the example environment files and fill in your values:

```bash
# Frontend
cp frontend/.env.example frontend/.env.local

# Backend
cp backend/.env.example backend/.env
```

### Database Setup

Initialize Prisma and generate the client:

```bash
cd backend
npm run prisma:generate
```

### Running the Applications

**Run both frontend and backend together (from root):**

```bash
npm run dev
```

**Run frontend only:**

```bash
npm run dev:frontend
```

**Run backend only:**

```bash
npm run dev:backend
```

- Frontend: http://localhost:3000
- Backend: http://localhost:5000

### Available Scripts (Root)

| Script | Description |
|--------|-------------|
| `npm run dev` | Run frontend and backend together |
| `npm run dev:frontend` | Run frontend development server |
| `npm run dev:backend` | Run backend development server |
| `npm run build:frontend` | Build frontend for production |
| `npm run build:backend` | Build backend for production |
| `npm run lint` | Run ESLint on both applications |

## Notes

- This is a setup-only stage. No UI, API endpoints, database models, or authentication logic has been implemented.
- Frontend and backend are independently manageable via their own `package.json`.
- Do not commit real secrets. Use `.env.example` files as references.
