-- ============================================================================
-- Add Moments and Preset Sentences Tables
-- ============================================================================
-- This migration adds the moment-based capture system tables as per design spec

-- ============================================================================
-- PRESET_SENTENCES TABLE
-- ============================================================================
-- Stores pre-written sentences for moment capture

CREATE TABLE IF NOT EXISTS preset_sentences (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('feed', 'sleep', 'cry', 'uncertain')),
  text TEXT NOT NULL,
  display_order INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  
  CONSTRAINT preset_sentences_text_length CHECK (char_length(text) >= 10 AND char_length(text) <= 200),
  CONSTRAINT preset_sentences_display_order_positive CHECK (display_order > 0)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_preset_sentences_category ON preset_sentences(category);
CREATE INDEX IF NOT EXISTS idx_preset_sentences_display_order ON preset_sentences(category, display_order);

-- RLS - Public read access for authenticated users
ALTER TABLE preset_sentences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view preset sentences"
  ON preset_sentences FOR SELECT
  TO authenticated
  USING (true);

-- ============================================================================
-- MOMENTS TABLE
-- ============================================================================
-- Stores moment-based experience capture (replaces event-based logging)

CREATE TABLE IF NOT EXISTS moments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  baby_id UUID NOT NULL REFERENCES babies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('feed', 'sleep', 'cry', 'uncertain')),
  preset_id TEXT REFERENCES preset_sentences(id) ON DELETE SET NULL,
  text_snapshot TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  
  CONSTRAINT moments_text_snapshot_length CHECK (char_length(text_snapshot) >= 1 AND char_length(text_snapshot) <= 500)
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_moments_baby_id ON moments(baby_id);
CREATE INDEX IF NOT EXISTS idx_moments_user_id ON moments(user_id);
CREATE INDEX IF NOT EXISTS idx_moments_timestamp ON moments(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_moments_category ON moments(category);
CREATE INDEX IF NOT EXISTS idx_moments_baby_timestamp ON moments(baby_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_moments_preset_id ON moments(preset_id);

-- Composite index for common query pattern
CREATE INDEX IF NOT EXISTS idx_moments_baby_category_timestamp 
  ON moments(baby_id, category, timestamp DESC);

-- RLS
ALTER TABLE moments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view moments for babies they have access to"
  ON moments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM baby_access
      WHERE baby_access.baby_id = moments.baby_id
      AND baby_access.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert moments for babies they have access to"
  ON moments FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM baby_access
      WHERE baby_access.baby_id = moments.baby_id
      AND baby_access.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own moments"
  ON moments FOR UPDATE
  USING (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM baby_access
      WHERE baby_access.baby_id = moments.baby_id
      AND baby_access.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their own moments"
  ON moments FOR DELETE
  USING (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM baby_access
      WHERE baby_access.baby_id = moments.baby_id
      AND baby_access.user_id = auth.uid()
    )
  );

-- ============================================================================
-- SEED PRESET SENTENCES
-- ============================================================================
-- Pre-populate with calming, validating sentences for all four categories

-- Feeding moments (5-7 sentences)
INSERT INTO preset_sentences (id, category, text, display_order) VALUES
  ('feed_1', 'feed', 'Feeding felt harder than usual today', 1),
  ('feed_2', 'feed', 'I''m not sure if my baby is eating enough', 2),
  ('feed_3', 'feed', 'Breastfeeding is painful', 3),
  ('feed_4', 'feed', 'My baby seems fussy after feeding', 4),
  ('feed_5', 'feed', 'I''m worried about feeding schedules', 5),
  ('feed_6', 'feed', 'Feeding is taking longer than expected', 6),
  ('feed_7', 'feed', 'I feel overwhelmed by feeding demands', 7)
ON CONFLICT (id) DO NOTHING;

-- Sleep moments (5-7 sentences)
INSERT INTO preset_sentences (id, category, text, display_order) VALUES
  ('sleep_1', 'sleep', 'My baby didn''t nap when I expected', 1),
  ('sleep_2', 'sleep', 'The nap was much shorter than usual', 2),
  ('sleep_3', 'sleep', 'Getting to sleep felt hard today', 3),
  ('sleep_4', 'sleep', 'Sleep feels inconsistent lately', 4),
  ('sleep_5', 'sleep', 'I''m not sure if this is okay', 5),
  ('sleep_6', 'sleep', 'My baby woke up more than usual', 6),
  ('sleep_7', 'sleep', 'I''m exhausted from the sleep patterns', 7)
ON CONFLICT (id) DO NOTHING;

-- Crying moments (5-7 sentences)
INSERT INTO preset_sentences (id, category, text, display_order) VALUES
  ('cry_1', 'cry', 'The crying feels overwhelming', 1),
  ('cry_2', 'cry', 'I don''t know why my baby is crying', 2),
  ('cry_3', 'cry', 'Nothing seems to help', 3),
  ('cry_4', 'cry', 'I feel helpless when my baby cries', 4),
  ('cry_5', 'cry', 'The crying lasted longer than usual', 5),
  ('cry_6', 'cry', 'I''m worried something is wrong', 6),
  ('cry_7', 'cry', 'The crying is making me anxious', 7)
ON CONFLICT (id) DO NOTHING;

-- Uncertain moments (5-7 sentences)
INSERT INTO preset_sentences (id, category, text, display_order) VALUES
  ('uncertain_1', 'uncertain', 'Something feels off but I can''t explain it', 1),
  ('uncertain_2', 'uncertain', 'I''m worried but don''t know why', 2),
  ('uncertain_3', 'uncertain', 'Today just feels hard', 3),
  ('uncertain_4', 'uncertain', 'I don''t know if I''m doing this right', 4),
  ('uncertain_5', 'uncertain', 'I need reassurance', 5),
  ('uncertain_6', 'uncertain', 'Everything feels overwhelming right now', 6),
  ('uncertain_7', 'uncertain', 'I''m not sure what my baby needs', 7)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- GRANTS
-- ============================================================================

GRANT SELECT ON preset_sentences TO authenticated;
GRANT ALL ON moments TO authenticated;

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE preset_sentences IS 'Pre-written sentences for moment capture across four categories';
COMMENT ON TABLE moments IS 'Moment-based experience capture with optional preset sentence reference';
COMMENT ON COLUMN moments.preset_id IS 'Reference to selected preset sentence (nullable for custom text)';
COMMENT ON COLUMN moments.text_snapshot IS 'Actual text submitted (preset or edited)';
