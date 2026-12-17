# Project Documentation

## Folder Structure Overview

### Frontend (`frontend/`)
| Folder | Purpose |
|--------|---------|
| `app/` | Next.js App Router routes and layouts |
| `components/` | Reusable React components |
| `features/` | Feature-based code organization |
| `hooks/` | Custom React hooks |
| `lib/` | Third-party library configurations and utilities |
| `services/` | API service layers (Axios instances, endpoints) |
| `types/` | TypeScript type definitions |
| `constants/` | Application-wide constants |

### Backend (`backend/`)
| Folder | Purpose |
|--------|---------|
| `src/config/` | Application configuration |
| `src/modules/` | Feature-based modules (auth, companies, users, customers, tickets) |
| `src/middleware/` | Express middleware |
| `src/utils/` | Utility functions |
| `src/types/` | TypeScript type definitions |
| `src/app.ts` | Express application setup |
| `src/server.ts` | Server entry point |
| `prisma/` | Prisma ORM schema and migrations |

## Environment Variables

### Frontend (`.env.local`)
- `NEXT_PUBLIC_API_URL` - Backend API base URL
- `NEXT_PUBLIC_APP_URL` - Frontend application URL

### Backend (`.env`)
- `PORT` - Server port
- `NODE_ENV` - Environment (development/production)
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - JWT signing secret
- `JWT_EXPIRES_IN` - JWT expiration
- `BCRYPT_SALT_ROUNDS` - bcrypt salt rounds

## Development Workflow

1. Install dependencies: `npm install` (root)
2. Start development: `npm run dev` (root)
3. Frontend server: `http://localhost:3000`
4. Backend server: `http://localhost:5000`

## Conventions

- Use TypeScript strict mode
- Follow Prettier formatting (2 spaces, single quotes, semicolons)
- Keep frontend and backend independently deployable
- Do not commit real secrets to version control
