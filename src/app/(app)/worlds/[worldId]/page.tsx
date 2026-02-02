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
  Plus, 
  Sparkles, 
  AlertTriangle,
  FileText,
  Settings
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { World, Entity, TimelineEvent } from '@/types/database';

interface WorldPageProps {
  params: Promise<{ worldId: string }>;
}

export default async function WorldPage({ params }: WorldPageProps) {
  const { worldId } = await params;
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login');
  }

  const { data: worldData } = await supabase
    .from('worlds')
    .select('*')
    .eq('id', worldId)
    .single();

  if (!worldData) {
    notFound();
  }
  const world = worldData as World;

  // Get entities grouped by type
  const { data: entitiesData } = await supabase
    .from('entities')
    .select('*')
    .eq('world_id', worldId)
    .order('created_at', { ascending: false });

  const { data: eventsData } = await supabase
    .from('events')
    .select('*')
    .eq('world_id', worldId)
    .order('sort_order', { ascending: true })
    .limit(5);

  const entities = (entitiesData || []) as Entity[];
  const events = (eventsData || []) as TimelineEvent[];

  const entityCounts = {
    character: entities.filter(e => e.type === 'character').length,
    location: entities.filter(e => e.type === 'location').length,
    faction: entities.filter(e => e.type === 'faction').length,
    item: entities.filter(e => e.type === 'item').length,
  };

  const recentEntities = entities.slice(0, 6);

  const entityTypeConfig = {
    character: { icon: Users, color: 'var(--entity-character)', label: 'Characters' },
    location: { icon: MapPin, color: 'var(--entity-location)', label: 'Locations' },
    faction: { icon: Shield, color: 'var(--entity-faction)', label: 'Factions' },
    item: { icon: Package, color: 'var(--entity-item)', label: 'Items' },
  };

  return (
    <div className="flex">
      <Sidebar worldId={world.id} worldName={world.name} />
      
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-semibold text-[var(--color-ink)]">
              {world.name}
            </h1>
            <div className="flex items-center gap-4 mt-2">
              {world.genre && (
                <span className="text-sm text-[var(--color-ink-muted)]">
                  {world.genre}
                </span>
              )}
              {world.tone && (
                <span className="text-sm text-[var(--color-ink-muted)] italic">
                  • {world.tone}
                </span>
              )}
            </div>
            {world.description && (
              <p className="text-[var(--color-ink-muted)] mt-3 max-w-2xl">
                {world.description}
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            <Link href={`/worlds/${worldId}/consistency`} className="btn btn-secondary">
              <AlertTriangle className="h-4 w-4" />
              Check Consistency
            </Link>
            <Link href={`/worlds/${worldId}/export`} className="btn btn-secondary">
              <FileText className="h-4 w-4" />
              Export
            </Link>
            <Link href={`/worlds/${worldId}/settings`} className="btn btn-ghost">
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Entity Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {(Object.keys(entityTypeConfig) as Array<keyof typeof entityTypeConfig>).map((type) => {
            const config = entityTypeConfig[type];
            const Icon = config.icon;
            return (
              <Link
                key={type}
                href={`/worlds/${worldId}/${type}s`}
                className="bg-white rounded-xl border border-[var(--border)] p-5 card-hover"
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: config.color }}
                  >
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-2xl font-display font-semibold text-[var(--color-ink)]">
                      {entityCounts[type]}
                    </p>
                    <p className="text-sm text-[var(--color-ink-muted)]">
                      {config.label}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-6 mb-8">
          <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4">
            Quick Add
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link 
              href={`/worlds/${worldId}/characters/new`}
              className="btn btn-secondary"
              style={{ borderColor: 'var(--entity-character)' }}
            >
              <Plus className="h-4 w-4" style={{ color: 'var(--entity-character)' }} />
              Character
            </Link>
            <Link 
              href={`/worlds/${worldId}/locations/new`}
              className="btn btn-secondary"
              style={{ borderColor: 'var(--entity-location)' }}
            >
              <Plus className="h-4 w-4" style={{ color: 'var(--entity-location)' }} />
              Location
            </Link>
            <Link 
              href={`/worlds/${worldId}/factions/new`}
              className="btn btn-secondary"
              style={{ borderColor: 'var(--entity-faction)' }}
            >
              <Plus className="h-4 w-4" style={{ color: 'var(--entity-faction)' }} />
              Faction
            </Link>
            <Link 
              href={`/worlds/${worldId}/items/new`}
              className="btn btn-secondary"
              style={{ borderColor: 'var(--entity-item)' }}
            >
              <Plus className="h-4 w-4" style={{ color: 'var(--entity-item)' }} />
              Item
            </Link>
            <Link 
              href={`/worlds/${worldId}/timeline/new`}
              className="btn btn-secondary"
            >
              <Plus className="h-4 w-4" />
              Event
            </Link>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Entities */}
          <div className="bg-white rounded-xl border border-[var(--border)] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold text-[var(--color-ink)]">
                Recent Entities
              </h2>
              <Sparkles className="h-5 w-5 text-[var(--color-gold)]" />
            </div>

            {recentEntities.length === 0 ? (
              <p className="text-[var(--color-ink-muted)] text-center py-8">
                No entities yet. Start by adding a character or location.
              </p>
            ) : (
              <div className="space-y-3">
                {recentEntities.map((entity) => {
                  const config = entityTypeConfig[entity.type];
                  const Icon = config.icon;
                  return (
                    <Link
                      key={entity.id}
                      href={`/worlds/${worldId}/${entity.type}s/${entity.id}`}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-[var(--color-parchment)] transition-colors"
                    >
                      <div 
                        className="w-8 h-8 rounded flex items-center justify-center"
                        style={{ backgroundColor: config.color }}
                      >
                        <Icon className="h-4 w-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-[var(--color-ink)] truncate">
                          {entity.name}
                        </p>
                        <p className="text-xs text-[var(--color-ink-muted)]">
                          {entity.type} • {formatDistanceToNow(new Date(entity.created_at), { addSuffix: true })}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Timeline Preview */}
          <div className="bg-white rounded-xl border border-[var(--border)] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold text-[var(--color-ink)]">
                Timeline
              </h2>
              <Link href={`/worlds/${worldId}/timeline`} className="text-sm text-[var(--color-gold-dark)] hover:underline">
                View All
              </Link>
            </div>

            {events.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-8 w-8 text-[var(--color-ink-muted)] mx-auto mb-3" />
                <p className="text-[var(--color-ink-muted)]">
                  No timeline events yet
                </p>
                <Link href={`/worlds/${worldId}/timeline/new`} className="btn btn-secondary mt-3">
                  <Plus className="h-4 w-4" />
                  Add First Event
                </Link>
              </div>
            ) : (
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-px bg-[var(--border)]" />
                <div className="space-y-4">
                  {events.map((event) => (
                    <Link
                      key={event.id}
                      href={`/worlds/${worldId}/timeline/${event.id}`}
                      className="block relative pl-10 group"
                    >
                      <div className="absolute left-2.5 top-1.5 w-3 h-3 rounded-full bg-[var(--color-gold)] border-2 border-white" />
                      <div className="p-3 rounded-lg group-hover:bg-[var(--color-parchment)] transition-colors">
                        <p className="text-xs text-[var(--color-gold-dark)] font-medium">
                          {event.date_label}
                        </p>
                        <p className="font-medium text-[var(--color-ink)]">
                          {event.title}
                        </p>
                        {event.description && (
                          <p className="text-sm text-[var(--color-ink-muted)] line-clamp-2 mt-1">
                            {event.description}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
