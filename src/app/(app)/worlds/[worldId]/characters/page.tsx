import { redirect, notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/Sidebar';
import { EntityList } from '@/components/EntityList';
import type { World, Entity } from '@/types/database';

interface CharactersPageProps {
  params: Promise<{ worldId: string }>;
}

export default async function CharactersPage({ params }: CharactersPageProps) {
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

  const { data: entitiesData } = await supabase
    .from('entities')
    .select('*')
    .eq('world_id', worldId)
    .eq('type', 'character')
    .order('updated_at', { ascending: false });

  const entities = (entitiesData || []) as Entity[];

  return (
    <div className="flex">
      <Sidebar worldId={world.id} worldName={world.name} />
      <main className="flex-1 ml-64 p-8">
        <EntityList 
          entities={entities} 
          worldId={worldId} 
          entityType="character" 
        />
      </main>
    </div>
  );
}
