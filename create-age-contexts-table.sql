-- Age Contexts Table for passive, age-based reassurance
-- Run this in your Supabase SQL editor to create the table

-- Create the table
CREATE TABLE IF NOT EXISTS age_contexts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  min_days INTEGER NOT NULL,
  max_days INTEGER NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Ensure age ranges don't overlap incorrectly
  CONSTRAINT valid_age_range CHECK (min_days <= max_days),
  CONSTRAINT non_negative_days CHECK (min_days >= 0 AND max_days >= 0)
);

-- Create index for efficient range queries
CREATE INDEX IF NOT EXISTS idx_age_contexts_days ON age_contexts(min_days, max_days);

-- Enable RLS (read-only access for all authenticated users)
ALTER TABLE age_contexts ENABLE ROW LEVEL SECURITY;

-- RLS Policy - Any authenticated user can read age contexts (static content)
CREATE POLICY "Authenticated users can read age contexts"
  ON age_contexts FOR SELECT
  TO authenticated
  USING (true);

-- =========================================
-- SEED DATA: Age-appropriate reassurance content
-- =========================================

-- Week 1 (0-6 days): The "fourth trimester" beginning
INSERT INTO age_contexts (id, min_days, max_days, title, body) VALUES
(gen_random_uuid(), 0, 6, 'Right now', 
'Many newborns are still adjusting to life outside the womb. It''s common to notice lots of sleeping, feeding, and quiet alertness mixed together. Every baby finds their own rhythm in these early days. There''s no schedule to follow — just being present with your baby is exactly what they need.');

-- Weeks 2-3 (7-20 days): Early adjustment
INSERT INTO age_contexts (id, min_days, max_days, title, body) VALUES
(gen_random_uuid(), 7, 20, 'Right now',
'Babies at this stage often have unpredictable patterns. You might notice periods of cluster feeding or fussiness that come and go. This doesn''t mean anything is wrong — it''s simply your baby communicating their needs in the only way they know how.');

-- Weeks 4-6 (21-41 days): First month settling
INSERT INTO age_contexts (id, min_days, max_days, title, body) VALUES
(gen_random_uuid(), 21, 41, 'Right now',
'Many parents notice their baby becoming more alert during this time. Fussy periods, especially in the evening, are incredibly common. This phase passes. Your patience and presence are more valuable than any technique or schedule.');

-- Weeks 7-9 (42-62 days): Two month transition
INSERT INTO age_contexts (id, min_days, max_days, title, body) VALUES
(gen_random_uuid(), 42, 62, 'Right now',
'It''s common to see your baby starting to engage more with the world around them. Some babies may seem more unsettled as they process new sensations. Others may appear calmer. Every baby''s journey looks different, and yours is finding their way beautifully.');

-- Weeks 10-13 (63-90 days): Third month
INSERT INTO age_contexts (id, min_days, max_days, title, body) VALUES
(gen_random_uuid(), 63, 90, 'Right now',
'Many babies around this time start showing more social smiles and sounds. Some days will feel easier than others — this ebb and flow is completely expected. Your baby is learning about the world through you, and simply being there is enough.');

-- Weeks 14-17 (91-118 days): Four month transition
INSERT INTO age_contexts (id, min_days, max_days, title, body) VALUES
(gen_random_uuid(), 91, 118, 'Right now',
'This period often brings changes in sleep and feeding patterns. It''s common for things that worked before to feel different now. Your baby is growing and changing, which sometimes means temporary disruptions. This doesn''t reflect anything you''re doing wrong.');

-- Weeks 18-25 (119-174 days): Five to six months
INSERT INTO age_contexts (id, min_days, max_days, title, body) VALUES
(gen_random_uuid(), 119, 174, 'Right now',
'Many babies become more curious and engaged at this stage. You might notice your baby wanting more interaction or stimulation. Some babies become more easily distracted during feeds. These shifts are signs of healthy development unfolding naturally.');

-- Weeks 26-35 (175-244 days): Six to eight months
INSERT INTO age_contexts (id, min_days, max_days, title, body) VALUES
(gen_random_uuid(), 175, 244, 'Right now',
'It''s common for babies to show preferences and express themselves more clearly now. You may see separation awareness emerging, which can feel intense but is a sign of healthy attachment. Your calm presence helps your baby feel secure as they explore their growing world.');

-- Weeks 36-52 (245-365 days): Nine to twelve months
INSERT INTO age_contexts (id, min_days, max_days, title, body) VALUES
(gen_random_uuid(), 245, 365, 'Right now',
'Many babies at this stage are busy exploring, testing boundaries, and communicating in new ways. Some days will feel challenging, others will surprise you with joy. Every parent-child relationship develops at its own pace. Trust the connection you''ve been building.');

-- Beyond one year (366+ days): Toddlerhood beginning
INSERT INTO age_contexts (id, min_days, max_days, title, body) VALUES
(gen_random_uuid(), 366, 730, 'Right now',
'Your little one is becoming more independent while still needing you deeply. It''s common for this age to bring big emotions and new challenges. The foundation you''ve built together continues to support them through every new phase.');
