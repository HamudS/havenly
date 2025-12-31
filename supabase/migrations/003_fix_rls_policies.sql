-- Fix infinite recursion in baby_access RLS policies
-- The issue is that the INSERT policy references baby_access itself

-- Drop the problematic policies
DROP POLICY IF EXISTS "Users can insert baby access" ON baby_access;
DROP POLICY IF EXISTS "Users can view baby access for accessible babies" ON baby_access;
DROP POLICY IF EXISTS "Users can update baby access for accessible babies" ON baby_access;

-- Recreate baby_access policies without self-reference for INSERT
-- For INSERT: Allow users to insert their own access record OR if they already have access to the baby
-- We use a simpler approach: users can only insert records for themselves
CREATE POLICY "Users can insert own baby access" ON baby_access
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- For SELECT: Users can see their own access records and access records for babies they have access to
-- Use a non-recursive approach by checking user_id directly first
CREATE POLICY "Users can view own baby access" ON baby_access
  FOR SELECT USING (user_id = auth.uid());

-- For UPDATE: Only allow updates to records the user owns
CREATE POLICY "Users can update own baby access" ON baby_access
  FOR UPDATE USING (user_id = auth.uid());

-- For DELETE: Only allow deletion of own records
CREATE POLICY "Users can delete own baby access" ON baby_access
  FOR DELETE USING (user_id = auth.uid());
