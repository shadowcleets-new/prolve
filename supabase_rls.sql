-- 1. Enable RLS on all tables
ALTER TABLE problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- 2. Policies for 'problems'
-- Anyone can view problems
CREATE POLICY "Allow public select on problems" 
ON problems FOR SELECT 
TO public 
USING (true);

-- Anyone can submit a problem (anon access)
CREATE POLICY "Allow public insert on problems" 
ON problems FOR INSERT 
TO public 
WITH CHECK (true);

-- Only authenticated admins can update or delete problems
CREATE POLICY "Allow authenticated update/delete on problems" 
ON problems FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- 3. Policies for 'feedback'
-- Anyone can submit feedback
CREATE POLICY "Allow public insert on feedback" 
ON feedback FOR INSERT 
TO public 
WITH CHECK (true);

-- Only authenticated admins can view or manage feedback
CREATE POLICY "Allow authenticated access to feedback" 
ON feedback FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- 4. Policies for 'votes'
-- Anyone can view votes
CREATE POLICY "Allow public select on votes" 
ON votes FOR SELECT 
TO public 
USING (true);

-- Anyone can vote
CREATE POLICY "Allow public insert on votes" 
ON votes FOR INSERT 
TO public 
WITH CHECK (true);

-- Only authenticated admins can delete or update votes
CREATE POLICY "Allow authenticated manage on votes" 
ON votes FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);
