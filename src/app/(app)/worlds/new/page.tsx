'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Sidebar } from '@/components/Sidebar';
import { ArrowLeft, Loader2, Sparkles } from 'lucide-react';

const genres = [
  'Fantasy',
  'Sci-Fi',
  'Horror',
  'Romance',
  'Mystery',
  'Historical',
  'Urban Fantasy',
  'Steampunk',
  'Post-Apocalyptic',
  'Mythology',
];

const tones = [
  'Dark and Gritty',
  'Whimsical',
  'Epic',
  'Intimate',
  'Mysterious',
  'Hopeful',
  'Tragic',
  'Comedic',
  'Suspenseful',
  'Romantic',
];

export default function NewWorldPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [genre, setGenre] = useState('');
  const [tone, setTone] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setError('You must be logged in to create a world');
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('worlds')
      .insert({
        user_id: user.id,
        name,
        genre: genre || null,
        tone: tone || null,
        description: description || null,
      })
      .select()
      .single();

    if (error) {
      setError(error.message);
      setLoading(false);
    } else if (data) {
      router.push(`/worlds/${data.id}`);
    }
  };

  return (
    <div className="flex">
      <Sidebar />
      
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="mb-8">
          <Link 
            href="/dashboard" 
            className="inline-flex items-center gap-2 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] mb-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Worlds
          </Link>
          <h1 className="font-display text-3xl font-semibold text-[var(--color-ink)]">
            Create a New World
          </h1>
          <p className="text-[var(--color-ink-muted)] mt-1">
            Set the foundation for your worldbuilding journey
          </p>
        </div>

        {/* Form */}
        <div className="max-w-2xl">
          <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-[var(--border)] p-8">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* Name */}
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
                placeholder="e.g., The Realm of Eldoria"
              />
            </div>

            {/* Genre */}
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

            {/* Tone */}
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

            {/* Description */}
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
                placeholder="A brief overview of your world..."
              />
            </div>

            {/* Submit */}
            <div className="flex items-center gap-4">
              <button
                type="submit"
                disabled={loading || !name.trim()}
                className="btn btn-primary"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Create World
                  </>
                )}
              </button>
              <Link href="/dashboard" className="btn btn-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
