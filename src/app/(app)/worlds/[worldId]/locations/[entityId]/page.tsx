import { redirect, notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/Sidebar';
import { EntityDetail } from '@/components/EntityDetail';
import type { World, Entity, Relationship, TimelineEvent } from '@/types/database';

interface LocationDetailPageProps {
  params: Promise<{ worldId: string; entityId: string }>;
}

export default async function LocationDetailPage({ params }: LocationDetailPageProps) {
  const { worldId, entityId } = await params;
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

  const { data: entityData } = await supabase
    .from('entities')
    .select('*')
    .eq('id', entityId)
    .eq('type', 'location')
    .single();

  if (!entityData) {
    notFound();
  }
  const entity = entityData as Entity;

  const { data: allEntitiesData } = await supabase
    .from('entities')
    .select('*')
    .eq('world_id', worldId);

  const { data: relationshipsData } = await supabase
    .from('relationships')
    .select('*')
    .eq('world_id', worldId);

  const { data: eventsData } = await supabase
    .from('events')
    .select('*')
    .eq('world_id', worldId)
    .order('sort_order', { ascending: true });

  const allEntities = (allEntitiesData || []) as Entity[];
  const relationships = (relationshipsData || []) as Relationship[];
  const events = (eventsData || []) as TimelineEvent[];

  return (
    <div className="flex">
      <Sidebar worldId={world.id} worldName={world.name} />
      <main className="flex-1 ml-64 p-8">
        <EntityDetail
          worldId={worldId}
          entity={entity}
          entityType="location"
          allEntities={allEntities}
          relationships={relationships}
          events={events}
        />
      </main>
    </div>
  );
}
