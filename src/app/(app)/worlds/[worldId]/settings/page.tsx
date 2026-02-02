'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Sidebar } from '@/components/Sidebar';
import { ArrowLeft, Loader2, Save, Trash2 } from 'lucide-react';
import type { World } from '@/types/database';

interface SettingsPageProps {
  params: Promise<{ worldId: string }>;
}

const genres = [
  'Fantasy', 'Sci-Fi', 'Horror', 'Romance', 'Mystery', 
  'Historical', 'Urban Fantasy', 'Steampunk', 'Post-Apocalyptic', 'Mythology',
];

const tones = [
  'Dark and Gritty', 'Whimsical', 'Epic', 'Intimate', 'Mysterious',
  'Hopeful', 'Tragic', 'Comedic', 'Suspenseful', 'Romantic',
];

export default function WorldSettingsPage({ params }: SettingsPageProps) {
  const { worldId } = use(params);
  const router = useRouter();
  const [world, setWorld] = useState<World | null>(null);
  const [name, setName] = useState('');
  const [genre, setGenre] = useState('');
  const [tone, setTone] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWorld = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('worlds')
        .select('*')
        .eq('id', worldId)
        .single();
      
      const worldData = data as World | null;
      if (worldData) {
        setWorld(worldData);
        setName(worldData.name);
        setGenre(worldData.genre || '');
        setTone(worldData.tone || '');
        setDescription(worldData.description || '');
      }
      setLoading(false);
    };

    fetchWorld();
  }, [worldId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const supabase = createClient();
    const { error } = await supabase
      .from('worlds')
      .update({
        name,
        genre: genre || null,
        tone: tone || null,
        description: description || null,
      })
      .eq('id', worldId);

    if (error) {
      setError(error.message);
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    const supabase = createClient();
    
    const { error } = await supabase
      .from('worlds')
      .delete()
      .eq('id', worldId);

    if (error) {
      setError(error.message);
      setDeleting(false);
    } else {
      router.push('/dashboard');
    }
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 ml-64 p-8 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--color-gold)]" />
        </main>
      </div>
    );
  }

  if (!world) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 ml-64 p-8">
          <p>World not found</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar worldId={world.id} worldName={world.name} />
      
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="mb-8">
          <Link 
            href={`/worlds/${worldId}`}
            className="inline-flex items-center gap-2 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] mb-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to World
          </Link>
          <h1 className="font-display text-3xl font-semibold text-[var(--color-ink)]">
            World Settings
          </h1>
        </div>

        <div className="max-w-2xl space-y-8">
          {/* Edit Form */}
          <form onSubmit={handleSave} className="bg-white rounded-xl border border-[var(--border)] p-8">
            <h2 className="font-display text-xl font-semibold text-[var(--color-ink)] mb-6">
              Edit World Details
            </h2>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="mb-6">
              <label htmlFor="name" className="block text-sm font-medium text-[var(--color-ink)] mb-2">
                World Name <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-3 bg-[var(--color-parchment)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent"
              />
            </div>

            <div className="mb-6">
              <label htmlFor="genre" className="block text-sm font-medium text-[var(--color-ink)] mb-2">
                Genre
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {genres.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGenre(g)}
                    className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
                      genre === g
                        ? 'bg-[var(--color-gold-dark)] text-white'
                        : 'bg-[var(--color-parchment-dark)] text-[var(--color-ink-muted)] hover:bg-[var(--color-parchment-darker)]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <input
                id="genre"
                type="text"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full px-4 py-3 bg-[var(--color-parchment)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent"
                placeholder="Or type a custom genre..."
              />
            </div>

            <div className="mb-6">
              <label htmlFor="tone" className="block text-sm font-medium text-[var(--color-ink)] mb-2">
                Tone
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {tones.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTone(t)}
                    className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
                      tone === t
                        ? 'bg-[var(--color-gold-dark)] text-white'
                        : 'bg-[var(--color-parchment-dark)] text-[var(--color-ink-muted)] hover:bg-[var(--color-parchment-darker)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <input
                id="tone"
                type="text"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full px-4 py-3 bg-[var(--color-parchment)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent"
                placeholder="Or describe your world's tone..."
              />
            </div>

            <div className="mb-8">
              <label htmlFor="description" className="block text-sm font-medium text-[var(--color-ink)] mb-2">
                Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-[var(--color-parchment)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="btn btn-primary"
            >
              {saving ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  Save Changes
                </>
              )}
            </button>
          </form>

          {/* Danger Zone */}
          <div className="bg-white rounded-xl border border-red-200 p-8">
            <h2 className="font-display text-xl font-semibold text-red-700 mb-4">
              Danger Zone
            </h2>
            <p className="text-[var(--color-ink-muted)] mb-6">
              Deleting this world will permanently remove all entities, relationships, and timeline events. This action cannot be undone.
            </p>
            
            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="btn btn-danger"
              >
                <Trash2 className="h-5 w-5" />
                Delete World
              </button>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-700 font-medium mb-4">
                  Are you sure you want to delete &ldquo;{world.name}&rdquo;?
                </p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="btn btn-danger"
                  >
                    {deleting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      'Yes, Delete Everything'
                    )}
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
