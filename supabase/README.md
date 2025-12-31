# Havenly Database Schema

This directory contains the database schema and migrations for the Havenly MVP application.

## Database Structure

### Tables

1. **users** - User authentication and profile information
2. **babies** - Baby profiles with basic information
3. **baby_access** - Junction table for shared parenting access
4. **events** - Event logging (feed, nap, cry activities)
5. **reassurance_metadata** - Metadata for AI reassurance caching

### Row Level Security (RLS)

All tables have RLS enabled with policies that ensure:
- Users can only access data for babies they have permission to view
- Multi-parent access is supported through the baby_access table
- Data isolation between different families

### Migrations

- `001_initial_schema.sql` - Creates all tables, indexes, and triggers
- `002_rls_policies.sql` - Sets up Row Level Security policies

### Development Data

- `seed.sql` - Sample data for development and testing

## Setup Instructions

1. **Local Development with Supabase CLI:**
   ```bash
   # Initialize Supabase project
   supabase init
   
   # Start local Supabase
   supabase start
   
   # Apply migrations
   supabase db reset
   
   # Load seed data
   supabase db seed
   ```

2. **Production Deployment:**
   - Migrations will be applied automatically through Supabase dashboard
   - Do not run seed data in production

## Key Features

- **Multi-parent support**: Multiple users can access the same baby profile
- **Event tracking**: Simple timestamp-based logging for baby activities
- **Secure access**: RLS policies ensure data privacy
- **Optimized queries**: Indexes on frequently queried columns
- **Audit trail**: Created timestamps on all records

## Data Privacy

- All user data is isolated through RLS policies
- No cross-family data access is possible
- Minimal data collection aligned with Havenly's privacy-first approach