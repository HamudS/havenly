-- Saved Reassurances Table
-- Run this in your Supabase SQL editor to create the table

CREATE TABLE IF NOT EXISTS saved_reassurances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_saved_reassurances_user_id ON saved_reassurances(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_reassurances_created_at ON saved_reassurances(created_at DESC);

-- Enable RLS
ALTER TABLE saved_reassurances ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own reassurances"
  ON saved_reassurances FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own reassurances"
  ON saved_reassurances FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reassurances"
  ON saved_reassurances FOR DELETE
  USING (auth.uid() = user_id);
