import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/Sidebar';
import { 
  Users, 
  Edit, 
  Sparkles, 
  ArrowLeft,
  Link as LinkIcon,
  Trash2
} from 'lucide-react';

export default async function CharacterPage({ 
  params 
}: { 
  params: Promise<{ worldId: string; entityId: string }> 
}) {
  const { worldId, entityId } = await params;
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: world, error: worldError } = await supabase
    .from('worlds')
    .select('*')
    .eq('id', worldId)
    .single();

  if (worldError || !world) notFound();

  const { data: character, error: charError } = await supabase
    .from('entities')
    .select('*')
    .eq('id', entityId)
    .eq('world_id', worldId)
    .single();

  if (charError || !character) notFound();

  // Get relationships
  const { data: relationshipsFrom } = await supabase
    .from('relationships')
    .select(`
      id,
      label,
      to_entity:to_entity_id(id, name, type)
    `)
    .eq('from_entity_id', entityId);

  const { data: relationshipsTo } = await supabase
    .from('relationships')
    .select(`
      id,
      label,
      from_entity:from_entity_id(id, name, type)
    `)
    .eq('to_entity_id', entityId);

  const attributes = character.attributes_json as Record<string, string> | null;

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar worldId={worldId} worldName={world.name} />
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-4xl mx-auto">
          {/* Back link */}
          <Link 
            href={`/worlds/${worldId}/characters`}
            className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Characters
          </Link>

          {/* Header */}
          <div className="card p-8 mb-8 animate-fade-in-up">
            <div className="flex items-start gap-6">
              <div className="w-24 h-24 rounded-2xl bg-[var(--entity-character)] flex items-center justify-center text-white text-4xl font-serif font-semibold shadow-lg">
                {character.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="entity-badge entity-badge-character mb-2">
                      <Users className="h-3 w-3" />
                      Character
                    </span>
                    <h1 className="font-serif text-3xl font-semibold text-[var(--text-primary)]">
                      {character.name}
                    </h1>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/worlds/${worldId}/characters/${entityId}/edit`}
                      className="btn btn-secondary"
                    >
                      <Edit className="h-4 w-4" />
                      Edit
                    </Link>
                  </div>
                </div>
                {character.tags && character.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {character.tags.map((tag: string) => (
                      <span key={tag} className="tag-pill">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Description */}
              {character.description && (
                <div className="card p-6 animate-fade-in-up delay-1">
                  <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)] mb-4">
                    Description
                  </h2>
                  <div className="prose-lore">
                    <p>{character.description}</p>
                  </div>
                </div>
              )}

              {/* Attributes */}
              {attributes && Object.keys(attributes).length > 0 && (
                <div className="card p-6 animate-fade-in-up delay-2">
                  <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)] mb-4">
                    Attributes
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {Object.entries(attributes).map(([key, value]) => (
                      <div key={key} className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                        <dt className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider mb-1">
                          {key}
                        </dt>
                        <dd className="text-[var(--text-primary)]">{value}</dd>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Expand CTA */}
              <Link
                href={`/worlds/${worldId}/characters/${entityId}/edit?expand=true`}
                className="card p-6 card-hover card-glow border-2 border-dashed border-[var(--accent-glow)] flex items-center gap-4 animate-fade-in-up delay-3"
              >
                <div className="w-12 h-12 rounded-xl bg-[var(--accent-primary)] flex items-center justify-center shadow-md">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                    AI Expand
                  </h3>
                  <p className="text-sm text-[var(--text-muted)]">
                    Generate plot hooks, secrets, and enriched backstory
                  </p>
                </div>
              </Link>
            </div>

            {/* Sidebar - Relationships */}
            <div className="space-y-6">
              <div className="card p-6 animate-fade-in-up delay-2">
                <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                  <LinkIcon className="h-4 w-4 text-[var(--accent-primary)]" />
                  Relationships
                </h2>

                {(!relationshipsFrom?.length && !relationshipsTo?.length) ? (
                  <p className="text-sm text-[var(--text-muted)]">
                    No relationships yet. Edit this character to add connections.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {relationshipsFrom?.map((rel) => {
                      const toEntity = rel.to_entity as unknown as { id: string; name: string; type: string } | null;
                      if (!toEntity) return null;
                      return (
                        <Link
                          key={rel.id}
                          href={`/worlds/${worldId}/${toEntity.type}s/${toEntity.id}`}
                          className="block p-3 rounded-lg bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors"
                        >
                          <p className="text-xs text-[var(--accent-primary)] font-medium mb-1">
                            {rel.label}
                          </p>
                          <p className="text-[var(--text-primary)]">
                            {toEntity.name}
                          </p>
                        </Link>
                      );
                    })}
                    {relationshipsTo?.map((rel) => {
                      const fromEntity = rel.from_entity as unknown as { id: string; name: string; type: string } | null;
                      if (!fromEntity) return null;
                      return (
                        <Link
                          key={rel.id}
                          href={`/worlds/${worldId}/${fromEntity.type}s/${fromEntity.id}`}
                          className="block p-3 rounded-lg bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors"
                        >
                          <p className="text-xs text-[var(--text-muted)] font-medium mb-1">
                            {rel.label} (from)
                          </p>
                          <p className="text-[var(--text-primary)]">
                            {fromEntity.name}
                          </p>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
