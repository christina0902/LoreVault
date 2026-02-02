import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/Sidebar';
import { 
  Users, 
  MapPin, 
  Shield, 
  Package, 
  Clock, 
  FileText, 
  Sparkles, 
  AlertCircle,
  ChevronRight,
  Plus,
  Settings
} from 'lucide-react';

export default async function WorldPage({ params }: { params: Promise<{ worldId: string }> }) {
  const { worldId } = await params;
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: world, error } = await supabase
    .from('worlds')
    .select('*')
    .eq('id', worldId)
    .single();

  if (error || !world) notFound();

  // Get entity counts by type
  const { data: entities } = await supabase
    .from('entities')
    .select('type')
    .eq('world_id', worldId);

  const counts = {
    character: entities?.filter(e => e.type === 'character').length || 0,
    location: entities?.filter(e => e.type === 'location').length || 0,
    faction: entities?.filter(e => e.type === 'faction').length || 0,
    item: entities?.filter(e => e.type === 'item').length || 0,
  };

  const { count: eventCount } = await supabase
    .from('events')
    .select('*', { count: 'exact', head: true })
    .eq('world_id', worldId);

  const entityCards = [
    { 
      type: 'characters', 
      label: 'Characters', 
      count: counts.character, 
      icon: Users, 
      color: 'var(--entity-character)',
      description: 'Heroes, villains, and everyone in between'
    },
    { 
      type: 'locations', 
      label: 'Locations', 
      count: counts.location, 
      icon: MapPin, 
      color: 'var(--entity-location)',
      description: 'Cities, dungeons, and secret hideaways'
    },
    { 
      type: 'factions', 
      label: 'Factions', 
      count: counts.faction, 
      icon: Shield, 
      color: 'var(--entity-faction)',
      description: 'Guilds, kingdoms, and shadowy organizations'
    },
    { 
      type: 'items', 
      label: 'Items', 
      count: counts.item, 
      icon: Package, 
      color: 'var(--entity-item)',
      description: 'Legendary artifacts and curious trinkets'
    },
  ];

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar worldId={worldId} worldName={world.name} />
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-6xl mx-auto">
          {/* World Header */}
          <div className="mb-10 animate-fade-in-up">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="font-serif text-4xl font-semibold text-[var(--text-primary)] mb-2">
                  {world.name}
                </h1>
                <div className="flex items-center gap-3">
                  {world.genre && (
                    <span className="px-3 py-1 rounded-full bg-[var(--bg-secondary)] text-sm font-medium text-[var(--text-secondary)]">
                      {world.genre}
                    </span>
                  )}
                  {world.tone && (
                    <span className="px-3 py-1 rounded-full bg-[var(--bg-tertiary)] text-sm text-[var(--text-muted)]">
                      {world.tone}
                    </span>
                  )}
                </div>
              </div>
              <Link
                href={`/worlds/${worldId}/settings`}
                className="btn btn-ghost"
              >
                <Settings className="h-4 w-4" />
                Settings
              </Link>
            </div>
            {world.description && (
              <p className="mt-4 text-lg text-[var(--text-secondary)] max-w-3xl leading-relaxed">
                {world.description}
              </p>
            )}
          </div>

          {/* Entity Cards Grid */}
          <div className="grid md:grid-cols-2 gap-6 mb-10">
            {entityCards.map((card, index) => (
              <Link
                key={card.type}
                href={`/worlds/${worldId}/${card.type}`}
                className={`group card p-6 card-hover animate-fade-in-up delay-${index + 1}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div 
                    className="w-14 h-14 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform"
                    style={{ backgroundColor: card.color }}
                  >
                    <card.icon className="h-7 w-7 text-white" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-3xl font-serif font-semibold text-[var(--text-primary)]">
                      {card.count}
                    </span>
                    <ChevronRight className="h-5 w-5 text-[var(--text-muted)] group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mb-1 group-hover:text-[var(--accent-primary)] transition-colors">
                  {card.label}
                </h3>
                <p className="text-sm text-[var(--text-muted)]">
                  {card.description}
                </p>
              </Link>
            ))}
          </div>

          {/* Timeline & Tools Section */}
          <div className="grid md:grid-cols-2 gap-6 mb-10">
            {/* Timeline Card */}
            <Link
              href={`/worlds/${worldId}/timeline`}
              className="group card p-6 card-hover animate-fade-in-up delay-5"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-xl bg-[var(--text-primary)] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                  <Clock className="h-7 w-7 text-[var(--bg-primary)]" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-serif font-semibold text-[var(--text-primary)]">
                    {eventCount || 0}
                  </span>
                  <ChevronRight className="h-5 w-5 text-[var(--text-muted)] group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
              <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mb-1 group-hover:text-[var(--accent-primary)] transition-colors">
                Timeline
              </h3>
              <p className="text-sm text-[var(--text-muted)]">
                Chronicle the history of your world
              </p>
            </Link>

            {/* Export Card */}
            <Link
              href={`/worlds/${worldId}/export`}
              className="group card p-6 card-hover animate-fade-in-up delay-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-xl bg-[var(--entity-faction)] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                  <FileText className="h-7 w-7 text-white" />
                </div>
                <ChevronRight className="h-5 w-5 text-[var(--text-muted)] group-hover:translate-x-1 transition-transform" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mb-1 group-hover:text-[var(--accent-primary)] transition-colors">
                Export World Bible
              </h3>
              <p className="text-sm text-[var(--text-muted)]">
                Generate a beautiful markdown document
              </p>
            </Link>
          </div>

          {/* AI Tools */}
          <div className="ornate-divider max-w-xs mx-auto mb-10">
            <span>✦</span>
          </div>

          <div className="grid md:grid-cols-2 gap-6 animate-fade-in-up delay-7">
            {/* AI Consistency Check */}
            <Link
              href={`/worlds/${worldId}/consistency`}
              className="group card p-6 card-hover card-glow border-2 border-[var(--accent-glow)]"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-[var(--accent-primary)] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <AlertCircle className="h-7 w-7 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-serif text-lg font-semibold text-[var(--text-primary)] mb-1 group-hover:text-[var(--accent-primary)] transition-colors flex items-center gap-2">
                    Consistency Check
                    <Sparkles className="h-4 w-4 text-[var(--accent-primary)] animate-sparkle" />
                  </h3>
                  <p className="text-sm text-[var(--text-muted)]">
                    Let AI analyze your world for plot holes and suggestions
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-[var(--text-muted)] group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Quick Create */}
            <div className="card p-6 bg-[var(--bg-secondary)] border-dashed">
              <h3 className="font-serif text-lg font-semibold text-[var(--text-primary)] mb-4">
                Quick Create
              </h3>
              <div className="flex flex-wrap gap-2">
                {entityCards.map(card => (
                  <Link
                    key={card.type}
                    href={`/worlds/${worldId}/${card.type}/new`}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] hover:border-[var(--accent-primary)] hover:shadow-md transition-all text-sm"
                  >
                    <Plus className="h-4 w-4" style={{ color: card.color }} />
                    <span className="text-[var(--text-secondary)]">{card.label.slice(0, -1)}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
