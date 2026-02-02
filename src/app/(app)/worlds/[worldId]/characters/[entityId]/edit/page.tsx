import { redirect, notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/Sidebar';
import { EntityEditor } from '@/components/EntityEditor';
import type { World, Entity, Relationship } from '@/types/database';

interface EditCharacterPageProps {
  params: Promise<{ worldId: string; entityId: string }>;
}

export default async function EditCharacterPage({ params }: EditCharacterPageProps) {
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
    .eq('type', 'character')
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

  const allEntities = (allEntitiesData || []) as Entity[];
  const relationships = (relationshipsData || []) as Relationship[];

  return (
    <div className="flex">
      <Sidebar worldId={world.id} worldName={world.name} />
      <main className="flex-1 ml-64 p-8">
        <EntityEditor 
          worldId={worldId}
          world={world}
          entityType="character"
          entity={entity}
          allEntities={allEntities}
          relationships={relationships}
        />
      </main>
    </div>
  );
}
