-- ============================================================================
-- Havenly MVP - Complete Database Schema
-- ============================================================================
-- Run this in your Supabase SQL editor to create all tables
-- 
-- Prerequisites:
-- - Supabase project with auth enabled
-- - UUID extension (enabled by default)
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- USERS TABLE
-- ============================================================================
-- Syncs with Supabase auth.users, stores additional user metadata

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  last_sign_in TIMESTAMP WITH TIME ZONE,
  preferences JSONB DEFAULT '{}'::jsonb,
  
  CONSTRAINT users_email_check CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================================================
-- BABIES TABLE
-- ============================================================================
-- Stores baby profiles

CREATE TABLE IF NOT EXISTS babies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT,
  birth_date DATE NOT NULL,
  feeding_type TEXT CHECK (feeding_type IN ('breast', 'bottle', 'mixed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  
  CONSTRAINT babies_name_length CHECK (name IS NULL OR (char_length(name) >= 1 AND char_length(name) <= 50)),
  CONSTRAINT babies_birth_date_valid CHECK (birth_date <= CURRENT_DATE AND birth_date >= '1900-01-01')
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_babies_birth_date ON babies(birth_date);
CREATE INDEX IF NOT EXISTS idx_babies_created_at ON babies(created_at);

-- Updated at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_babies_updated_at
  BEFORE UPDATE ON babies
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- RLS (access controlled via baby_access table)
ALTER TABLE babies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view babies they have access to"
  ON babies FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM baby_access
      WHERE baby_access.baby_id = babies.id
      AND baby_access.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update babies they have parent access to"
  ON babies FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM baby_access
      WHERE baby_access.baby_id = babies.id
      AND baby_access.user_id = auth.uid()
      AND baby_access.role = 'parent'
    )
  );

CREATE POLICY "Users can insert babies"
  ON babies FOR INSERT
  WITH CHECK (true); -- Access control handled by baby_access

-- ============================================================================
-- BABY_ACCESS TABLE
-- ============================================================================
-- Links users to babies with role-based access

CREATE TABLE IF NOT EXISTS baby_access (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  baby_id UUID NOT NULL REFERENCES babies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'parent' CHECK (role IN ('parent', 'caregiver')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  
  CONSTRAINT baby_access_unique UNIQUE (baby_id, user_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_baby_access_user_id ON baby_access(user_id);
CREATE INDEX IF NOT EXISTS idx_baby_access_baby_id ON baby_access(baby_id);
CREATE INDEX IF NOT EXISTS idx_baby_access_role ON baby_access(role);

-- RLS
ALTER TABLE baby_access ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own baby access"
  ON baby_access FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Parents can manage baby access"
  ON baby_access FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM baby_access ba
      WHERE ba.baby_id = baby_access.baby_id
      AND ba.user_id = auth.uid()
      AND ba.role = 'parent'
    )
  );

CREATE POLICY "Users can create their own access"
  ON baby_access FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- EVENTS TABLE
-- ============================================================================
-- Stores baby activity events (feeds, naps, cries)

CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  baby_id UUID NOT NULL REFERENCES babies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('feed', 'nap_start', 'nap_end', 'cry')),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  duration_minutes INTEGER CHECK (duration_minutes IS NULL OR duration_minutes > 0),
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  
  -- Soft delete support
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_events_baby_id ON events(baby_id);
CREATE INDEX IF NOT EXISTS idx_events_user_id ON events(user_id);
CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_events_event_type ON events(event_type);
CREATE INDEX IF NOT EXISTS idx_events_baby_timestamp ON events(baby_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_events_not_deleted ON events(baby_id) WHERE deleted_at IS NULL;

-- Composite index for common query pattern
CREATE INDEX IF NOT EXISTS idx_events_baby_type_timestamp 
  ON events(baby_id, event_type, timestamp DESC) 
  WHERE deleted_at IS NULL;

-- RLS
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view events for babies they have access to"
  ON events FOR SELECT
  USING (
    deleted_at IS NULL AND
    EXISTS (
      SELECT 1 FROM baby_access
      WHERE baby_access.baby_id = events.baby_id
      AND baby_access.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert events for babies they have access to"
  ON events FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM baby_access
      WHERE baby_access.baby_id = events.baby_id
      AND baby_access.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own events"
  ON events FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can soft delete their own events"
  ON events FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- SAVED_REASSURANCES TABLE
-- ============================================================================
-- Stores AI-generated reassurance history

CREATE TABLE IF NOT EXISTS saved_reassurances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  baby_id UUID NOT NULL REFERENCES babies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reassurance TEXT NOT NULL,
  explanation TEXT,
  suggestion_title TEXT,
  suggestion_description TEXT,
  baby_age_weeks INTEGER NOT NULL DEFAULT 0,
  feeding_type TEXT,
  feeds_last_24h INTEGER NOT NULL DEFAULT 0,
  naps_last_24h INTEGER NOT NULL DEFAULT 0,
  cries_last_24h INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_saved_reassurances_user_id ON saved_reassurances(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_reassurances_baby_id ON saved_reassurances(baby_id);
CREATE INDEX IF NOT EXISTS idx_saved_reassurances_created_at ON saved_reassurances(created_at DESC);

-- RLS
ALTER TABLE saved_reassurances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own reassurances"
  ON saved_reassurances FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own reassurances"
  ON saved_reassurances FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reassurances"
  ON saved_reassurances FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- REASSURANCE_METADATA TABLE
-- ============================================================================
-- Tracks reassurance interactions for analytics (privacy-preserving)

CREATE TABLE IF NOT EXISTS reassurance_metadata (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  baby_id UUID NOT NULL REFERENCES babies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  input_hash TEXT NOT NULL, -- Hashed input for deduplication
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_reassurance_metadata_user_id ON reassurance_metadata(user_id);
CREATE INDEX IF NOT EXISTS idx_reassurance_metadata_input_hash ON reassurance_metadata(input_hash);
CREATE INDEX IF NOT EXISTS idx_reassurance_metadata_created_at ON reassurance_metadata(created_at DESC);

-- RLS
ALTER TABLE reassurance_metadata ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own metadata"
  ON reassurance_metadata FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own metadata"
  ON reassurance_metadata FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- AUDIT LOG TABLE (Optional - for compliance)
-- ============================================================================
-- Tracks sensitive operations for audit trail

CREATE TABLE IF NOT EXISTS audit_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id UUID,
  metadata JSONB DEFAULT '{}'::jsonb,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_audit_log_user_id ON audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_action ON audit_log(action);
CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_log_resource ON audit_log(resource_type, resource_id);

-- RLS - Only admins can view audit logs (or service role)
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- No user-facing policies - access via service role only

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function to log audit events (call from API routes)
CREATE OR REPLACE FUNCTION log_audit_event(
  p_user_id UUID,
  p_action TEXT,
  p_resource_type TEXT,
  p_resource_id UUID DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb,
  p_ip_address INET DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO audit_log (user_id, action, resource_type, resource_id, metadata, ip_address, user_agent)
  VALUES (p_user_id, p_action, p_resource_type, p_resource_id, p_metadata, p_ip_address, p_user_agent)
  RETURNING id INTO v_id;
  
  RETURN v_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get active nap for a baby
CREATE OR REPLACE FUNCTION get_active_nap(p_baby_id UUID, p_user_id UUID)
RETURNS TABLE (
  id UUID,
  timestamp TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT e.id, e.timestamp
  FROM events e
  WHERE e.baby_id = p_baby_id
    AND e.event_type = 'nap_start'
    AND e.deleted_at IS NULL
    AND NOT EXISTS (
      SELECT 1 FROM events e2
      WHERE e2.baby_id = p_baby_id
        AND e2.event_type = 'nap_end'
        AND e2.timestamp > e.timestamp
        AND e2.deleted_at IS NULL
    )
  ORDER BY e.timestamp DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- GRANTS
-- ============================================================================
-- Grant necessary permissions to authenticated users

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE users IS 'User profiles synced with Supabase auth';
COMMENT ON TABLE babies IS 'Baby profiles with basic information';
COMMENT ON TABLE baby_access IS 'Links users to babies with role-based access control';
COMMENT ON TABLE events IS 'Activity events (feeds, naps, cries) for babies';
COMMENT ON TABLE saved_reassurances IS 'AI-generated reassurance history';
COMMENT ON TABLE reassurance_metadata IS 'Privacy-preserving analytics for reassurance usage';
COMMENT ON TABLE audit_log IS 'Audit trail for sensitive operations';
