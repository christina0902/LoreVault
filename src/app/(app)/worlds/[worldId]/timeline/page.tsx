import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/Sidebar';
import { Clock, Plus, Users, MapPin, Shield, Package } from 'lucide-react';
import type { Entity, EntityType, World, TimelineEvent } from '@/types/database';

interface TimelinePageProps {
  params: Promise<{ worldId: string }>;
}

const entityTypeConfig = {
  character: { icon: Users, color: 'var(--entity-character)' },
  location: { icon: MapPin, color: 'var(--entity-location)' },
  faction: { icon: Shield, color: 'var(--entity-faction)' },
  item: { icon: Package, color: 'var(--entity-item)' },
};

export default async function TimelinePage({ params }: TimelinePageProps) {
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

  const { data: eventsData } = await supabase
    .from('events')
    .select('*')
    .eq('world_id', worldId)
    .order('sort_order', { ascending: true });

  const { data: entitiesData } = await supabase
    .from('entities')
    .select('*')
    .eq('world_id', worldId);

  const events = (eventsData || []) as TimelineEvent[];
  const entities = (entitiesData || []) as Entity[];

  const entityMap = new Map<string, Entity>();
  entities.forEach(e => entityMap.set(e.id, e));

  return (
    <div className="flex">
      <Sidebar worldId={world.id} worldName={world.name} />
      
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[var(--color-ink)] flex items-center justify-center">
              <Clock className="h-5 w-5 text-[var(--color-gold)]" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
                Timeline
              </h1>
              <p className="text-sm text-[var(--color-ink-muted)]">
                {events.length} events
              </p>
            </div>
          </div>
          <Link href={`/worlds/${worldId}/timeline/new`} className="btn btn-primary">
            <Plus className="h-4 w-4" />
            Add Event
          </Link>
        </div>

        {/* Empty State */}
        {events.length === 0 && (
          <div className="bg-white rounded-xl border border-[var(--border)] p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-[var(--color-parchment-dark)] flex items-center justify-center mx-auto mb-6">
              <Clock className="h-8 w-8 text-[var(--color-ink-muted)]" />
            </div>
            <h2 className="font-display text-xl font-semibold text-[var(--color-ink)] mb-2">
              No Timeline Events Yet
            </h2>
            <p className="text-[var(--color-ink-muted)] max-w-md mx-auto mb-6">
              Chronicle the history of your world. Add key events, eras, and turning points.
            </p>
            <Link href={`/worlds/${worldId}/timeline/new`} className="btn btn-primary">
              <Plus className="h-4 w-4" />
              Create First Event
            </Link>
          </div>
        )}

        {/* Timeline */}
        {events.length > 0 && (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[var(--color-gold)] via-[var(--color-gold-dark)] to-[var(--color-ink-muted)]" />

            <div className="space-y-6">
              {events.map((event, index) => {
                const linkedEntities = (event.entity_ids || [])
                  .map(id => entityMap.get(id))
                  .filter(Boolean) as Entity[];

                return (
                  <div 
                    key={event.id} 
                    className="relative pl-20 animate-fade-in opacity-0"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    {/* Timeline dot */}
                    <div className="absolute left-6 top-6 w-5 h-5 rounded-full bg-[var(--color-gold)] border-4 border-[var(--background)] shadow-sm" />
                    
                    <Link
                      href={`/worlds/${worldId}/timeline/${event.id}`}
                      className="block bg-white rounded-xl border border-[var(--border)] p-6 card-hover"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <span className="inline-block px-3 py-1 bg-[var(--color-gold-light)] text-[var(--color-gold-dark)] text-sm font-medium rounded-full mb-2">
                            {event.date_label}
                          </span>
                          <h3 className="font-display text-xl font-semibold text-[var(--color-ink)]">
                            {event.title}
                          </h3>
                        </div>
                      </div>

                      {event.description && (
                        <p className="text-[var(--color-ink-muted)] mb-4 line-clamp-3">
                          {event.description}
                        </p>
                      )}

                      {linkedEntities.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {linkedEntities.map((entity) => {
                            const config = entityTypeConfig[entity.type as EntityType];
                            const Icon = config.icon;
                            return (
                              <span
                                key={entity.id}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--color-parchment)] rounded-full text-sm"
                              >
                                <Icon className="h-3.5 w-3.5" style={{ color: config.color }} />
                                {entity.name}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
