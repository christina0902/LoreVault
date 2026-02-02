import { redirect, notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/Sidebar';
import { EntityEditor } from '@/components/EntityEditor';
import type { World, Entity } from '@/types/database';

interface NewLocationPageProps {
  params: Promise<{ worldId: string }>;
}

export default async function NewLocationPage({ params }: NewLocationPageProps) {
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

  const { data: allEntitiesData } = await supabase
    .from('entities')
    .select('*')
    .eq('world_id', worldId);

  const allEntities = (allEntitiesData || []) as Entity[];

  return (
    <div className="flex">
      <Sidebar worldId={world.id} worldName={world.name} />
      <main className="flex-1 ml-64 p-8">
        <EntityEditor 
          worldId={worldId}
          world={world}
          entityType="location"
          allEntities={allEntities}
        />
      </main>
    </div>
  );
}
