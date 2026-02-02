import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/Sidebar';
import { Plus, Globe, Users, MapPin, Clock, Sparkles, ChevronRight } from 'lucide-react';

export default async function DashboardPage() {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: worlds } = await supabase
    .from('worlds')
    .select('*')
    .order('updated_at', { ascending: false });

  // Get counts for each world
  const worldsWithCounts = await Promise.all(
    (worlds || []).map(async (world) => {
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

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar />
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-10 animate-fade-in-up">
            <div>
              <h1 className="font-serif text-3xl font-semibold text-[var(--text-primary)] mb-2">
                Your Worlds
              </h1>
              <p className="text-[var(--text-muted)]">
                {worlds?.length === 0 
                  ? 'Begin your worldbuilding journey' 
                  : `${worlds?.length} world${worlds?.length === 1 ? '' : 's'} in your vault`
                }
              </p>
            </div>
            <Link
              href="/worlds/new"
              className="btn btn-primary magic-glow"
            >
              <Plus className="h-5 w-5" />
              Create World
            </Link>
          </div>

          {/* Worlds Grid */}
          {worldsWithCounts.length === 0 ? (
            <div className="text-center py-20 animate-fade-in-up delay-1">
              <div className="w-24 h-24 rounded-2xl bg-[var(--bg-secondary)] flex items-center justify-center mx-auto mb-6">
                <Globe className="h-12 w-12 text-[var(--text-muted)]" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)] mb-3">
                No Worlds Yet
              </h2>
              <p className="text-[var(--text-muted)] mb-8 max-w-md mx-auto">
                Every epic story starts with a world. Create your first one and begin populating it with characters, locations, and lore.
              </p>
              <Link
                href="/worlds/new"
                className="btn btn-primary magic-glow text-lg px-8 py-3"
              >
                <Sparkles className="h-5 w-5" />
                Create Your First World
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {worldsWithCounts.map((world, index) => (
                <Link
                  key={world.id}
                  href={`/worlds/${world.id}`}
                  className={`group card p-6 card-hover card-glow animate-fade-in-up delay-${index + 1}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[var(--accent-primary)] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                      <Globe className="h-6 w-6 text-white" />
                    </div>
                    <ChevronRight className="h-5 w-5 text-[var(--text-muted)] group-hover:translate-x-1 transition-transform" />
                  </div>
                  
                  <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mb-2 group-hover:text-[var(--accent-primary)] transition-colors">
                    {world.name}
                  </h3>
                  
                  {world.genre && (
                    <div className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-secondary)] mb-3">
                      {world.genre}
                      {world.tone && ` · ${world.tone}`}
                    </div>
                  )}
                  
                  {world.description && (
                    <p className="text-sm text-[var(--text-muted)] mb-4 line-clamp-2">
                      {world.description}
                    </p>
                  )}
                  
                  <div className="flex items-center gap-4 pt-4 border-t border-[var(--border-light)] text-sm">
                    <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
                      <Users className="h-4 w-4" />
                      <span>{world.entityCount} entities</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
                      <Clock className="h-4 w-4" />
                      <span>{world.eventCount} events</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
