-- ==========================================
-- PROLVE FINALIZED SECURITY POLICIES (v2)
-- ==========================================

-- 1. Cleanup: Drop existing policies to ensure clean state
DROP POLICY IF EXISTS "Allow public select on problems" ON problems;
DROP POLICY IF EXISTS "Allow public insert on problems" ON problems;
DROP POLICY IF EXISTS "Allow authenticated update/delete on problems" ON problems;
DROP POLICY IF EXISTS "Allow anonymous update on problems" ON problems;
DROP POLICY IF EXISTS "Allow anonymous delete on problems" ON problems;
DROP POLICY IF EXISTS "Allow public read access on problems" ON problems;
DROP POLICY IF EXISTS "Allow anonymous insert on problems" ON problems;

DROP POLICY IF EXISTS "Allow public insert on feedback" ON feedback;
DROP POLICY IF EXISTS "Allow authenticated access to feedback" ON feedback;
DROP POLICY IF EXISTS "Allow public read on feedback" ON feedback;

DROP POLICY IF EXISTS "Allow public select on votes" ON votes;
DROP POLICY IF EXISTS "Allow public insert on votes" ON votes;
DROP POLICY IF EXISTS "Allow authenticated manage on votes" ON votes;
DROP POLICY IF EXISTS "Allow public read access on votes" ON votes;
DROP POLICY IF EXISTS "Allow anonymous insert on votes" ON votes;

-- 2. TABLE: problems
ALTER TABLE problems ENABLE ROW LEVEL SECURITY;

-- Anyone can view problems
CREATE POLICY "Enable read access for all users" 
ON problems FOR SELECT 
TO public 
USING (true);

-- Anyone can submit a problem, but they cannot spoof votes or status
CREATE POLICY "Enable insert for public submissions" 
ON problems FOR INSERT 
TO public 
WITH CHECK (
    vote_count = 0 AND 
    status = 'open'
);

-- Only authenticated admins can update or delete problems
CREATE POLICY "Enable all access for admins" 
ON problems FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- 3. TABLE: feedback
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- Anyone can submit feedback
CREATE POLICY "Enable insert for public feedback" 
ON feedback FOR INSERT 
TO public 
WITH CHECK (true);

-- ONLY authenticated admins can view feedback
CREATE POLICY "Enable admin read access for feedback" 
ON feedback FOR SELECT 
TO authenticated 
USING (true);

-- 4. TABLE: votes
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- Anyone can view vote counts (via SELECT)
CREATE POLICY "Enable read access for votes" 
ON votes FOR SELECT 
TO public 
USING (true);

-- Anyone can cast a vote
CREATE POLICY "Enable insert for public voting" 
ON votes FOR INSERT 
TO public 
WITH CHECK (true);

-- Only admins can manage votes (delete/edit)
CREATE POLICY "Enable admin management for votes" 
ON votes FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);
