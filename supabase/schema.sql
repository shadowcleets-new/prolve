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
-- For MVP, we will allow anonymous reads and inserts since we don't have user accounts yet.
ALTER TABLE public.problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;

-- Allow anonymous read access
CREATE POLICY "Allow public read access on problems"
    ON public.problems FOR SELECT USING (true);

CREATE POLICY "Allow public read access on votes"
    ON public.votes FOR SELECT USING (true);

-- Allow anonymous insert access
CREATE POLICY "Allow anonymous insert on problems"
    ON public.problems FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow anonymous insert on votes"
    ON public.votes FOR INSERT WITH CHECK (true);

-- Allow updates to status by anyone for now (MVP Admin)
CREATE POLICY "Allow anonymous update on problems"
    ON public.problems FOR UPDATE USING (true);

-- Allow anonymous delete access (for admin clear operation)
CREATE POLICY "Allow anonymous delete on problems"
    ON public.problems FOR DELETE USING (true);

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

CREATE POLICY "Allow public insert on feedback"
    ON public.feedback FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read on feedback"
    ON public.feedback FOR SELECT USING (true);
