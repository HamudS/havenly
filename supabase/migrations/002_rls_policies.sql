-- Enable Row Level Security on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE babies ENABLE ROW LEVEL SECURITY;
ALTER TABLE baby_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE reassurance_metadata ENABLE ROW LEVEL SECURITY;

-- Users table policies
-- Users can only see and update their own record
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Babies table policies
-- Users can only see babies they have access to
CREATE POLICY "Users can view accessible babies" ON babies
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM baby_access 
      WHERE baby_access.baby_id = babies.id 
      AND baby_access.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update accessible babies" ON babies
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM baby_access 
      WHERE baby_access.baby_id = babies.id 
      AND baby_access.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert babies" ON babies
  FOR INSERT WITH CHECK (true);

-- Baby_access table policies
-- Users can see access records for babies they have access to
CREATE POLICY "Users can view baby access for accessible babies" ON baby_access
  FOR SELECT USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM baby_access ba2 
      WHERE ba2.baby_id = baby_access.baby_id 
      AND ba2.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert baby access" ON baby_access
  FOR INSERT WITH CHECK (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM baby_access ba2 
      WHERE ba2.baby_id = baby_access.baby_id 
      AND ba2.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update baby access for accessible babies" ON baby_access
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM baby_access ba2 
      WHERE ba2.baby_id = baby_access.baby_id 
      AND ba2.user_id = auth.uid()
    )
  );

-- Events table policies
-- Users can only see events for babies they have access to
CREATE POLICY "Users can view events for accessible babies" ON events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM baby_access 
      WHERE baby_access.baby_id = events.baby_id 
      AND baby_access.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert events for accessible babies" ON events
  FOR INSERT WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM baby_access 
      WHERE baby_access.baby_id = events.baby_id 
      AND baby_access.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own events for accessible babies" ON events
  FOR UPDATE USING (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM baby_access 
      WHERE baby_access.baby_id = events.baby_id 
      AND baby_access.user_id = auth.uid()
    )
  );

-- Reassurance_metadata table policies
-- Users can only see reassurance metadata for babies they have access to
CREATE POLICY "Users can view reassurance metadata for accessible babies" ON reassurance_metadata
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM baby_access 
      WHERE baby_access.baby_id = reassurance_metadata.baby_id 
      AND baby_access.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert reassurance metadata for accessible babies" ON reassurance_metadata
  FOR INSERT WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM baby_access 
      WHERE baby_access.baby_id = reassurance_metadata.baby_id 
      AND baby_access.user_id = auth.uid()
    )
  );