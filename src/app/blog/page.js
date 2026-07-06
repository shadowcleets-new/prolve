import Link from 'next/link';
import { createClient } from '@/utils/supabase/server';

export const revalidate = 300;

export const metadata = {
  title: 'Blog — Prolve',
  description:
    'Guides and insights on ethnic wear quality, fit, and shopping smarter — from the Prolve community.',
};

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default async function BlogIndexPage() {
  let posts = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('posts')
      .select('slug, title, meta_description, published_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(50);
    posts = data ?? [];
  } catch {
    posts = [];
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="font-serif text-4xl font-semibold tracking-tight mb-2">Blog</h1>
      <p className="text-muted-foreground mb-10">
        Guides and insights on ethnic wear quality, fit, and shopping smarter.
      </p>

      {posts.length === 0 ? (
        <p className="text-muted-foreground italic">No articles yet — check back soon.</p>
      ) : (
        <ul className="space-y-8">
          {posts.map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}`} className="group block">
                <h2 className="font-serif text-2xl font-medium group-hover:underline">
                  {p.title}
                </h2>
                {p.meta_description && (
                  <p className="text-muted-foreground mt-1">{p.meta_description}</p>
                )}
                <time
                  dateTime={p.published_at}
                  className="text-sm text-muted-foreground mt-1 block"
                >
                  {formatDate(p.published_at)}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
