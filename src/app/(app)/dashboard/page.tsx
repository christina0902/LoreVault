import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/Sidebar';
import { Plus, Globe, Calendar, BookOpen, Sparkles, Users, MapPin, Shield, Package } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { World } from '@/types/database';

export default async function DashboardPage() {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login');
  }

  const { data: worlds } = await supabase
    .from('worlds')
    .select('*')
    .order('updated_at', { ascending: false });

  const worldsList: World[] = worlds || [];

  // Get entity counts for each world
  const worldsWithCounts = await Promise.all(
    worldsList.map(async (world) => {
      const { count: entityCount } = await supabase
        .from('entities')
        .select('*', { count: 'exact', head: true })
        .eq('world_id', world.id);
      
      const { count: eventCount } = await supabase
        .from('events')
        .select('*', { count: 'exact', head: true })
        .eq('world_id', world.id);

      return {
        ...world,
        entityCount: entityCount || 0,
        eventCount: eventCount || 0,
      };
    })
  );

  const genreColors: Record<string, string> = {
    fantasy: 'bg-purple-100 text-purple-700',
    'sci-fi': 'bg-blue-100 text-blue-700',
    horror: 'bg-red-100 text-red-700',
    romance: 'bg-pink-100 text-pink-700',
    mystery: 'bg-amber-100 text-amber-700',
    historical: 'bg-orange-100 text-orange-700',
  };

  return (
    <div className="flex">
      <Sidebar />
      
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-semibold text-[var(--color-ink)]">
              Your Worlds
            </h1>
            <p className="text-[var(--color-ink-muted)] mt-1">
              Welcome back! Select a world to continue building or create a new one.
            </p>
          </div>
          <Link href="/worlds/new" className="btn btn-primary">
            <Plus className="h-5 w-5" />
            New World
          </Link>
        </div>

        {/* Empty State */}
        {worldsWithCounts.length === 0 && (
          <div className="bg-white rounded-xl border border-[var(--border)] p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-[var(--color-parchment-dark)] flex items-center justify-center mx-auto mb-6">
              <Globe className="h-8 w-8 text-[var(--color-ink-muted)]" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-[var(--color-ink)] mb-2">
              No Worlds Yet
            </h2>
            <p className="text-[var(--color-ink-muted)] max-w-md mx-auto mb-6">
              Every great story begins with a world. Create your first one and start populating it with characters, locations, and lore.
            </p>
            <Link href="/worlds/new" className="btn btn-primary">
              <Sparkles className="h-5 w-5" />
              Create Your First World
            </Link>
          </div>
        )}

        {/* Worlds Grid */}
        {worldsWithCounts.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {worldsWithCounts.map((world, index) => (
              <Link
                key={world.id}
                href={`/worlds/${world.id}`}
                className={`block bg-white rounded-xl border border-[var(--border)] p-6 card-hover animate-fade-in opacity-0`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[var(--color-ink)] to-[var(--color-ink-light)] flex items-center justify-center">
                    <BookOpen className="h-6 w-6 text-[var(--color-gold)]" />
                  </div>
                  {world.genre && (
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${genreColors[world.genre.toLowerCase()] || 'bg-gray-100 text-gray-700'}`}>
                      {world.genre}
                    </span>
                  )}
                </div>

                <h3 className="font-display text-xl font-semibold text-[var(--color-ink)] mb-1">
                  {world.name}
                </h3>
                
                {world.tone && (
                  <p className="text-sm text-[var(--color-ink-muted)] mb-3 italic">
                    {world.tone}
                  </p>
                )}

                {world.description && (
                  <p className="text-sm text-[var(--color-ink-muted)] line-clamp-2 mb-4">
                    {world.description}
                  </p>
                )}

                <div className="flex items-center gap-4 text-xs text-[var(--color-ink-muted)]">
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {world.entityCount} entities
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {world.eventCount} events
                  </span>
                </div>

                <div className="mt-4 pt-4 border-t border-[var(--border)] text-xs text-[var(--color-ink-muted)]">
                  Updated {formatDistanceToNow(new Date(world.updated_at), { addSuffix: true })}
                </div>
              </Link>
            ))}

            {/* New World Card */}
            <Link
              href="/worlds/new"
              className="flex flex-col items-center justify-center bg-[var(--color-parchment-dark)] rounded-xl border-2 border-dashed border-[var(--border)] p-6 min-h-[240px] hover:border-[var(--color-gold)] hover:bg-[var(--color-parchment)] transition-colors group"
            >
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mb-4 group-hover:bg-[var(--color-gold)] transition-colors">
                <Plus className="h-6 w-6 text-[var(--color-ink-muted)] group-hover:text-white transition-colors" />
              </div>
              <span className="font-medium text-[var(--color-ink-muted)] group-hover:text-[var(--color-ink)] transition-colors">
                Create New World
              </span>
            </Link>
          </div>
        )}

        {/* Quick Tips */}
        <div className="mt-12 bg-[var(--color-parchment-dark)] rounded-xl p-6">
          <h3 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4">
            Quick Tips
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-start gap-3">
              <Users className="h-5 w-5 text-[var(--entity-character)] mt-0.5" />
              <div>
                <p className="font-medium text-sm">Characters</p>
                <p className="text-xs text-[var(--color-ink-muted)]">The people who drive your story</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-[var(--entity-location)] mt-0.5" />
              <div>
                <p className="font-medium text-sm">Locations</p>
                <p className="text-xs text-[var(--color-ink-muted)]">Places where events unfold</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-[var(--entity-faction)] mt-0.5" />
              <div>
                <p className="font-medium text-sm">Factions</p>
                <p className="text-xs text-[var(--color-ink-muted)]">Groups with shared goals</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Package className="h-5 w-5 text-[var(--entity-item)] mt-0.5" />
              <div>
                <p className="font-medium text-sm">Items</p>
                <p className="text-xs text-[var(--color-ink-muted)]">Objects of significance</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
