# Havenly MVP

AI-powered reassurance app for first-time parents. We help you understand what's common for your baby through gentle logging and age-appropriate reassurance.

**[Try the live demo](https://havenly-plum.vercel.app)**. It needs no account and uses prewritten answers.

## Features

- **One-Tap Logging**: Simple event tracking for feeds, naps, and crying
- **AI Reassurance**: Contextual, calming responses about your baby's patterns
- **Age-Appropriate Guidance**: Responses tailored to your baby's specific age
- **Privacy-First**: Your data stays secure and is never sold or shared
- **Mobile-Optimized**: Designed for tired parents using one hand

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- **Data fetching**: TanStack React Query
- **Backend**: Next.js API routes; AI reassurance through OpenRouter
- **Database**: Supabase (PostgreSQL) with Row Level Security
- **Authentication**: Supabase Auth with magic link email and Google sign-in
- **Rate limiting**: Upstash Redis, with an in-memory fallback
- **Monitoring**: Sentry for errors, Pino for logs, Web Vitals
- **Testing**: Jest with fast-check for property-based testing
- **Linting**: ESLint 9 flat config (`eslint.config.mjs`)
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 20.9.0 or higher
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/HamudS/havenly.git
   cd havenly
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.local.example .env.local
   ```
   
   Fill in your Supabase credentials, your OpenRouter key and the app URL.
   Upstash and Sentry are optional for local development.

4. Set up the database. In the Supabase SQL editor (or with the Supabase CLI),
   run the files in `supabase/migrations/` in order, then
   `create-age-contexts-table.sql` for the age-based reassurance content.
   `supabase/seed.sql` has sample data for development.

5. Run the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo mode

Set `NEXT_PUBLIC_DEMO_MODE=true` to run Havenly without Supabase or an AI key.
Visitors start with a sample baby and need no account. Their data stays in their
browser, and answers come from `src/lib/demo/content.ts` instead of live AI.

```bash
NEXT_PUBLIC_DEMO_MODE=true npm run dev
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:property` - Run property-based tests only
- `npm run type-check` - Run TypeScript type checking

## Project Structure

```
src/
├── app/                 # Next.js App Router pages and API routes (app/api)
├── components/          # React components
├── contexts/            # Auth and theme providers
├── hooks/               # React Query and app hooks
├── lib/                 # Utilities: database, security, validation, logging
├── providers/           # React Query provider
├── types/               # TypeScript types and Zod schemas
└── __tests__/           # Unit, integration and property-based tests
supabase/                # Migrations, RLS policies and seed data
public/                  # PWA manifest, service worker and images
```

## Continuous Integration

GitHub Actions (`.github/workflows`) runs the type check, lint and all tests
on every push and pull request to `main`.

## Design Philosophy

Havenly is built with emotional safety as the top priority. Every feature is designed to:

- **Reduce anxiety** rather than increase it
- **Provide reassurance** over analytical data
- **Use calming language** and avoid alarming terms
- **Prioritize emotional support** over precision
- **Maintain a maternal, supportive tone** throughout

## Contributing

This is an MVP focused on core functionality. All changes must pass the quality test: "Does this make a tired first-time parent feel calmer?"

## License

MIT License, as set in `package.json`.