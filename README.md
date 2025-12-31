# Havenly MVP

AI-powered reassurance app for first-time parents. We help you understand what's common for your baby through gentle logging and age-appropriate reassurance.

## Features

- **One-Tap Logging**: Simple event tracking for feeds, naps, and crying
- **AI Reassurance**: Contextual, calming responses about your baby's patterns
- **Age-Appropriate Guidance**: Responses tailored to your baby's specific age
- **Privacy-First**: Your data stays secure and is never sold or shared
- **Mobile-Optimized**: Designed for tired parents using one hand

## Tech Stack

- **Frontend**: Next.js 14 with App Router, TypeScript, Tailwind CSS
- **Backend**: Next.js API routes with server-side AI processing
- **Database**: Supabase (PostgreSQL) with real-time subscriptions
- **Authentication**: Supabase Auth with magic link email authentication
- **Testing**: Jest with fast-check for property-based testing
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 20.9.0 or higher
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd havenly-mvp
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.local.example .env.local
   ```
   
   Fill in your Supabase credentials and other environment variables.

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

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
├── app/                 # Next.js App Router pages
├── components/          # React components
├── lib/                 # Utility functions and configurations
├── types/               # TypeScript type definitions
└── __tests__/           # Test files
```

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

MIT License - see LICENSE file for details.