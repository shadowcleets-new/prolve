-- UTEONT publishing target: blog posts written by the Publishing agent,
-- rendered at /blog and /blog/[slug]. Public may read only published rows;
-- all writes go through the service role (no anon/auth write policies).
CREATE TABLE IF NOT EXISTS public.posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  meta_title text,
  meta_description text,
  body_md text NOT NULL,
  json_ld jsonb,
  status text NOT NULL DEFAULT 'published',
  published_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public can read published posts" ON public.posts;
CREATE POLICY "public can read published posts"
  ON public.posts FOR SELECT
  USING (status = 'published');

CREATE INDEX IF NOT EXISTS posts_published_idx
  ON public.posts (status, published_at DESC);
