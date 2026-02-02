import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/Sidebar';
import { ArrowLeft, Edit, Clock, Users, MapPin, Shield, Package } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Entity, EntityType, World, TimelineEvent } from '@/types/database';

interface EventDetailPageProps {
  params: Promise<{ worldId: string; eventId: string }>;
}

const entityTypeConfig = {
  character: { icon: Users, color: 'var(--entity-character)' },
  location: { icon: MapPin, color: 'var(--entity-location)' },
  faction: { icon: Shield, color: 'var(--entity-faction)' },
  item: { icon: Package, color: 'var(--entity-item)' },
};

export default async function EventDetailPage({ params }: EventDetailPageProps) {
  const { worldId, eventId } = await params;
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

  const { data: eventData } = await supabase
    .from('events')
    .select('*')
    .eq('id', eventId)
    .single();

  if (!eventData) {
    notFound();
  }
  const event = eventData as TimelineEvent;

  const { data: entitiesData } = await supabase
    .from('entities')
    .select('*')
    .eq('world_id', worldId);

  const entities = (entitiesData || []) as Entity[];
  const linkedEntities = (event.entity_ids || [])
    .map(id => entities.find(e => e.id === id))
    .filter(Boolean) as Entity[];

  return (
    <div className="flex">
      <Sidebar worldId={world.id} worldName={world.name} />
      
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-3xl">
          {/* Header */}
          <div className="mb-8">
            <Link 
              href={`/worlds/${worldId}/timeline`}
              className="inline-flex items-center gap-2 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] mb-4 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Timeline
            </Link>
            
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-block px-3 py-1 bg-[var(--color-gold-light)] text-[var(--color-gold-dark)] text-sm font-medium rounded-full mb-3">
                  {event.date_label}
                </span>
                <h1 className="font-display text-3xl font-semibold text-[var(--color-ink)]">
                  {event.title}
                </h1>
                <p className="text-sm text-[var(--color-ink-muted)] mt-2">
                  Created {formatDistanceToNow(new Date(event.created_at), { addSuffix: true })}
                </p>
              </div>
              
              <Link 
                href={`/worlds/${worldId}/timeline/${event.id}/edit`}
                className="btn btn-primary"
              >
                <Edit className="h-4 w-4" />
                Edit
              </Link>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-6">
            {/* Description */}
            {event.description && (
              <div className="bg-white rounded-xl border border-[var(--border)] p-6">
                <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-[var(--color-gold)]" />
                  Event Description
                </h2>
                <div className="prose-lore text-[var(--color-ink)]">
                  {event.description.split('\n\n').map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Linked Entities */}
            <div className="bg-white rounded-xl border border-[var(--border)] p-6">
              <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4">
                Involved Entities
              </h2>

              {linkedEntities.length === 0 ? (
                <p className="text-[var(--color-ink-muted)]">
                  No entities linked to this event.
                </p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {linkedEntities.map((entity) => {
                    const config = entityTypeConfig[entity.type as EntityType];
                    const Icon = config.icon;
                    return (
                      <Link
                        key={entity.id}
                        href={`/worlds/${worldId}/${entity.type}s/${entity.id}`}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-[var(--color-parchment)] transition-colors"
                      >
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: config.color }}
                        >
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-[var(--color-ink)]">
                            {entity.name}
                          </p>
                          <p className="text-xs text-[var(--color-ink-muted)]">
                            {entity.type}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
