import { notFound } from 'next/navigation';
import Link from 'next/link';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
import { createClient } from '@/utils/supabase/server';

export const revalidate = 300;

async function getPost(slug) {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('posts')
      .select('slug, title, meta_title, meta_description, body_md, json_ld, published_at')
      .eq('status', 'published')
      .eq('slug', slug)
      .maybeSingle();
    return data ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: 'Not found — Prolve' };
  return {
    title: post.meta_title || `${post.title} — Prolve`,
    description: post.meta_description || undefined,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.meta_title || post.title,
      description: post.meta_description || undefined,
      type: 'article',
      publishedTime: post.published_at,
    },
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  // Content comes from our own human-approved pipeline, but it passes through
  // an LLM upstream — sanitize as defense-in-depth (strips scripts/handlers).
  const html = sanitizeHtml(marked.parse(post.body_md ?? ''), {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2']),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ['src', 'alt', 'title'],
    },
  });

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      {post.json_ld && (
        <script
          type="application/ld+json"
          // <-escape prevents a "</script>" inside the JSON from
          // breaking out of the tag.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(post.json_ld).replace(/</g, '\\u003c'),
          }}
        />
      )}
      <Link href="/blog" className="text-sm text-muted-foreground hover:underline">
        ← All articles
      </Link>
      <h1 className="font-serif text-4xl font-semibold tracking-tight mt-4 mb-2">
        {post.title}
      </h1>
      <time
        dateTime={post.published_at}
        className="text-sm text-muted-foreground block mb-8"
      >
        {new Date(post.published_at).toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
      </time>
      <article
        className="prose prose-neutral max-w-none prose-headings:font-serif"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </main>
  );
}
