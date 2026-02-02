import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/Sidebar';
import { Clock, Plus, ChevronRight, Sparkles, Calendar, Users, MapPin, Shield, Package } from 'lucide-react';

const entityIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  character: Users,
  location: MapPin,
  faction: Shield,
  item: Package,
};

export default async function TimelinePage({ params }: { params: Promise<{ worldId: string }> }) {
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

  const { data: events } = await supabase
    .from('events')
    .select(`
      *,
      event_entities:event_entities(
        entity:entity_id(id, name, type)
      )
    `)
    .eq('world_id', worldId)
    .order('date_label', { ascending: true });

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar worldId={worldId} worldName={world.name} />
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-10 animate-fade-in-up">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-[var(--text-primary)] flex items-center justify-center shadow-lg">
                <Clock className="h-7 w-7 text-[var(--bg-primary)]" />
              </div>
              <div>
                <h1 className="font-serif text-3xl font-semibold text-[var(--text-primary)]">
                  Timeline
                </h1>
                <p className="text-[var(--text-muted)]">
                  {events?.length || 0} events in {world.name}
                </p>
              </div>
            </div>
            <Link
              href={`/worlds/${worldId}/timeline/new`}
              className="btn btn-primary magic-glow"
            >
              <Plus className="h-5 w-5" />
              New Event
            </Link>
          </div>

          {/* Timeline */}
          {!events || events.length === 0 ? (
            <div className="text-center py-20 animate-fade-in-up delay-1">
              <div className="w-24 h-24 rounded-2xl bg-[var(--bg-secondary)] flex items-center justify-center mx-auto mb-6">
                <Clock className="h-12 w-12 text-[var(--text-muted)]" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)] mb-3">
                No Events Yet
              </h2>
              <p className="text-[var(--text-muted)] mb-8 max-w-md mx-auto">
                Every world has a history. Chronicle the pivotal moments that shaped your universe.
              </p>
              <Link
                href={`/worlds/${worldId}/timeline/new`}
                className="btn btn-primary magic-glow text-lg px-8 py-3"
              >
                <Sparkles className="h-5 w-5" />
                Add Your First Event
              </Link>
            </div>
          ) : (
            <div className="relative">
              {/* Timeline line */}
              <div className="timeline-line" />
              
              <div className="space-y-8 ml-12">
                {events.map((event, index) => (
                  <Link
                    key={event.id}
                    href={`/worlds/${worldId}/timeline/${event.id}`}
                    className={`group block relative animate-fade-in-up delay-${Math.min(index + 1, 8)}`}
                  >
                    {/* Timeline dot */}
                    <div className="timeline-dot -left-12" />
                    
                    <div className="card p-6 card-hover">
                      {/* Date badge */}
                      <div className="flex items-center gap-2 mb-3">
                        <Calendar className="h-4 w-4 text-[var(--accent-primary)]" />
                        <span className="text-sm font-medium text-[var(--accent-primary)]">
                          {event.date_label}
                        </span>
                      </div>
                      
                      {/* Title */}
                      <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mb-2 group-hover:text-[var(--accent-primary)] transition-colors flex items-center justify-between">
                        {event.title || 'Untitled Event'}
                        <ChevronRight className="h-5 w-5 text-[var(--text-muted)] group-hover:translate-x-1 transition-transform" />
                      </h3>
                      
                      {/* Description */}
                      {event.description && (
                        <p className="text-[var(--text-muted)] mb-4 line-clamp-2">
                          {event.description}
                        </p>
                      )}
                      
                      {/* Linked entities */}
                      {event.event_entities && event.event_entities.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-3 border-t border-[var(--border-light)]">
                          {event.event_entities.map((ee: { entity: { id: string; name: string; type: string } | null }) => {
                            if (!ee.entity) return null;
                            const Icon = entityIcons[ee.entity.type] || Users;
                            return (
                              <span
                                key={ee.entity.id}
                                className={`entity-badge entity-badge-${ee.entity.type}`}
                              >
                                <Icon className="h-3 w-3" />
                                {ee.entity.name}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
