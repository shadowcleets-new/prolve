-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create Problems Table
CREATE TABLE public.problems (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    original_text TEXT NOT NULL,
    translated_text TEXT,
    detected_language VARCHAR(50),
    category VARCHAR(50) NOT NULL,
    issue_type VARCHAR(50),
    suggested_title VARCHAR(255),
    severity VARCHAR(20),
    sentiment VARCHAR(50),
    confidence NUMERIC(3, 2),
    vote_count INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'open',
    user_edited BOOLEAN DEFAULT false,
    city VARCHAR(100),
    state VARCHAR(100),
    major_outfit_source TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Votes Table
CREATE TABLE public.votes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    problem_id UUID NOT NULL REFERENCES public.problems(id) ON DELETE CASCADE,
    voter_cookie VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(problem_id, voter_cookie)
);

-- Create RPC Function to securely increment votes
CREATE OR REPLACE FUNCTION increment_vote(problem_id UUID)
RETURNS JSON AS $$
DECLARE
  new_count INT;
BEGIN
  UPDATE public.problems
  SET vote_count = vote_count + 1
  WHERE id = problem_id
  RETURNING vote_count INTO new_count;

  RETURN json_build_object('vote_count', new_count);
END;
$$ LANGUAGE plpgsql;

-- Set up Row Level Security (RLS)
ALTER TABLE public.problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;

-- 1. PROBLEMS Policies
CREATE POLICY "Enable read access for all users" 
ON public.problems FOR SELECT 
TO public 
USING (true);

CREATE POLICY "Enable insert for public submissions" 
ON public.problems FOR INSERT 
TO public 
WITH CHECK (vote_count = 0 AND status = 'open');

CREATE POLICY "Enable all access for admins" 
ON public.problems FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- 2. VOTES Policies
CREATE POLICY "Enable read access for votes" 
ON public.votes FOR SELECT 
TO public 
USING (true);

CREATE POLICY "Enable insert for public voting" 
ON public.votes FOR INSERT 
TO public 
WITH CHECK (true);

CREATE POLICY "Enable admin management for votes" 
ON public.votes FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- ============================
-- Feedback / Support Table
-- ============================
CREATE TABLE public.feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(30) NOT NULL,         -- 'bug', 'suggestion', 'improvement'
    message TEXT NOT NULL,
    screenshot TEXT,                    -- base64 data URL (optional)
    page VARCHAR(255),                 -- which page the user was on
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable insert for public feedback" 
ON public.feedback FOR INSERT 
TO public 
WITH CHECK (true);

CREATE POLICY "Enable admin read access for feedback" 
ON public.feedback FOR SELECT 
TO authenticated 
USING (true);

