import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/Sidebar';
import { Users, Plus, ChevronRight, Sparkles, Search } from 'lucide-react';

export default async function CharactersPage({ params }: { params: Promise<{ worldId: string }> }) {
  const { worldId } = await params;
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: world, error: worldError } = await supabase
    .from('worlds')
    .select('*')
    .eq('id', worldId)
    .single();

  if (worldError || !world) notFound();

  const { data: characters } = await supabase
    .from('entities')
    .select('*')
    .eq('world_id', worldId)
    .eq('type', 'character')
    .order('name');

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar worldId={worldId} worldName={world.name} />
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-10 animate-fade-in-up">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-[var(--entity-character)] flex items-center justify-center shadow-lg">
                <Users className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="font-serif text-3xl font-semibold text-[var(--text-primary)]">
                  Characters
                </h1>
                <p className="text-[var(--text-muted)]">
                  {characters?.length || 0} in {world.name}
                </p>
              </div>
            </div>
            <Link
              href={`/worlds/${worldId}/characters/new`}
              className="btn btn-primary magic-glow"
            >
              <Plus className="h-5 w-5" />
              New Character
            </Link>
          </div>

          {/* Characters List */}
          {!characters || characters.length === 0 ? (
            <div className="text-center py-20 animate-fade-in-up delay-1">
              <div className="w-24 h-24 rounded-2xl bg-[var(--bg-secondary)] flex items-center justify-center mx-auto mb-6">
                <Users className="h-12 w-12 text-[var(--text-muted)]" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)] mb-3">
                No Characters Yet
              </h2>
              <p className="text-[var(--text-muted)] mb-8 max-w-md mx-auto">
                Every world needs its cast. Create your first character — a hero, a villain, or someone in between.
              </p>
              <Link
                href={`/worlds/${worldId}/characters/new`}
                className="btn btn-primary magic-glow text-lg px-8 py-3"
              >
                <Sparkles className="h-5 w-5" />
                Create Your First Character
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {characters.map((character, index) => (
                <Link
                  key={character.id}
                  href={`/worlds/${worldId}/characters/${character.id}`}
                  className={`group card p-6 card-hover flex items-center gap-6 animate-fade-in-up delay-${Math.min(index + 1, 8)}`}
                >
                  {/* Avatar */}
                  <div className="w-16 h-16 rounded-full bg-[var(--entity-character)] flex items-center justify-center text-white text-2xl font-serif font-semibold shadow-md group-hover:scale-110 transition-transform">
                    {character.name.charAt(0).toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                      {character.name}
                    </h3>
                    {character.tags && character.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {character.tags.slice(0, 4).map((tag: string) => (
                          <span key={tag} className="tag-pill">
                            {tag}
                          </span>
                        ))}
                        {character.tags.length > 4 && (
                          <span className="tag-pill">+{character.tags.length - 4}</span>
                        )}
                      </div>
                    )}
                    {character.description && (
                      <p className="text-sm text-[var(--text-muted)] mt-2 line-clamp-2">
                        {character.description}
                      </p>
                    )}
                  </div>

                  <ChevronRight className="h-5 w-5 text-[var(--text-muted)] group-hover:translate-x-1 transition-transform" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
