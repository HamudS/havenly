-- Seed data for development
-- This file contains sample data for testing and development

-- Insert sample users (these would normally be created through Supabase Auth)
INSERT INTO users (id, email, created_at) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'parent1@example.com', NOW() - INTERVAL '30 days'),
  ('550e8400-e29b-41d4-a716-446655440002', 'parent2@example.com', NOW() - INTERVAL '25 days')
ON CONFLICT (email) DO NOTHING;

-- Insert sample babies
INSERT INTO babies (id, name, birth_date, feeding_type, created_at) VALUES
  ('660e8400-e29b-41d4-a716-446655440001', 'Emma', '2024-10-01', 'breast', NOW() - INTERVAL '25 days'),
  ('660e8400-e29b-41d4-a716-446655440002', 'Oliver', '2024-09-15', 'mixed', NOW() - INTERVAL '20 days')
ON CONFLICT (id) DO NOTHING;

-- Insert baby access relationships (shared parenting)
INSERT INTO baby_access (baby_id, user_id, role, created_at) VALUES
  ('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'parent', NOW() - INTERVAL '25 days'),
  ('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 'parent', NOW() - INTERVAL '24 days'),
  ('660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'parent', NOW() - INTERVAL '20 days')
ON CONFLICT (baby_id, user_id) DO NOTHING;

-- Insert sample events for the past few days
INSERT INTO events (baby_id, user_id, event_type, timestamp, duration_minutes, created_at) VALUES
  -- Emma's events (shared between two parents)
  ('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'feed', NOW() - INTERVAL '2 hours', NULL, NOW() - INTERVAL '2 hours'),
  ('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'nap_start', NOW() - INTERVAL '4 hours', NULL, NOW() - INTERVAL '4 hours'),
  ('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 'nap_end', NOW() - INTERVAL '3 hours', 60, NOW() - INTERVAL '3 hours'),
  ('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 'cry', NOW() - INTERVAL '1 hour', NULL, NOW() - INTERVAL '1 hour'),
  
  -- Yesterday's events
  ('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'feed', NOW() - INTERVAL '1 day 6 hours', NULL, NOW() - INTERVAL '1 day 6 hours'),
  ('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'nap_start', NOW() - INTERVAL '1 day 8 hours', NULL, NOW() - INTERVAL '1 day 8 hours'),
  ('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'nap_end', NOW() - INTERVAL '1 day 7 hours', 90, NOW() - INTERVAL '1 day 7 hours'),
  
  -- Oliver's events (single parent)
  ('660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'feed', NOW() - INTERVAL '3 hours', NULL, NOW() - INTERVAL '3 hours'),
  ('660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'nap_start', NOW() - INTERVAL '5 hours', NULL, NOW() - INTERVAL '5 hours'),
  ('660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'nap_end', NOW() - INTERVAL '4 hours', 45, NOW() - INTERVAL '4 hours')
ON CONFLICT (id) DO NOTHING;

-- Insert sample reassurance metadata
INSERT INTO reassurance_metadata (baby_id, user_id, input_hash, created_at) VALUES
  ('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'hash_example_1', NOW() - INTERVAL '1 day'),
  ('660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'hash_example_2', NOW() - INTERVAL '2 hours')
ON CONFLICT (id) DO NOTHING;

-- Insert sample moments (moment-based capture)
INSERT INTO moments (baby_id, user_id, category, preset_id, text_snapshot, timestamp, created_at) VALUES
  -- Emma's moments
  ('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'feed', 'feed_1', 'Feeding felt harder than usual today', NOW() - INTERVAL '2 hours', NOW() - INTERVAL '2 hours'),
  ('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 'sleep', 'sleep_2', 'The nap was much shorter than usual', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
  ('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'cry', 'cry_1', 'The crying feels overwhelming', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
  
  -- Oliver's moments
  ('660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'uncertain', 'uncertain_3', 'Today just feels hard', NOW() - INTERVAL '1 hour', NOW() - INTERVAL '1 hour'),
  ('660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'feed', NULL, 'Feeding is going okay but I worry about schedules', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days')
ON CONFLICT (id) DO NOTHING;