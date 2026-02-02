'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Sidebar } from '@/components/Sidebar';
import { Globe, Sparkles, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const genres = [
  'Fantasy',
  'Sci-Fi',
  'Steampunk',
  'Horror',
  'Romance',
  'Historical',
  'Urban Fantasy',
  'Post-Apocalyptic',
  'Mythology',
  'Other'
];

const tones = [
  'Epic & Sweeping',
  'Dark & Gritty',
  'Light & Whimsical',
  'Mystery & Intrigue',
  'Romantic & Dramatic',
  'Action-Packed',
  'Philosophical',
  'Cozy & Comforting'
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
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setError('You must be logged in to create a world.');
      setLoading(false);
      return;
    }

    const { data, error: insertError } = await supabase
      .from('worlds')
      .insert({
        name,
        genre: genre || null,
        tone: tone || null,
        description: description || null,
        user_id: user.id,
      })
      .select()
      .single();

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
    } else {
      router.push(`/worlds/${data.id}`);
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar />
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-2xl mx-auto">
          {/* Back link */}
          <Link 
            href="/dashboard" 
            className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>

          {/* Header */}
          <div className="text-center mb-10 animate-fade-in-up">
            <div className="w-20 h-20 rounded-2xl bg-[var(--accent-primary)] flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Globe className="h-10 w-10 text-white" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-[var(--text-primary)] mb-3">
              Create a New World
            </h1>
            <p className="text-[var(--text-muted)] max-w-md mx-auto">
              Give your world a name and set its tone. You can always change these later.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="card p-8 animate-fade-in-up delay-1">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-6">
              {/* World Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                  World Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-4 py-3.5 rounded-xl"
                  placeholder="The Realm of Eldoria..."
                />
              </div>

              {/* Genre Selection */}
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-3">
                  Genre
                </label>
                <div className="flex flex-wrap gap-2">
                  {genres.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGenre(genre === g ? '' : g)}
                      className={`px-4 py-2 rounded-full text-sm transition-all ${
                        genre === g
                          ? 'bg-[var(--accent-primary)] text-white shadow-md'
                          : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tone Selection */}
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-3">
                  Tone
                </label>
                <div className="flex flex-wrap gap-2">
                  {tones.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTone(tone === t ? '' : t)}
                      className={`px-4 py-2 rounded-full text-sm transition-all ${
                        tone === t
                          ? 'bg-[var(--text-primary)] text-[var(--bg-primary)] shadow-md'
                          : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3.5 rounded-xl"
                  placeholder="A brief overview of your world... What makes it unique? What stories will unfold here?"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="mt-8 flex justify-end">
              <button
                type="submit"
                disabled={loading || !name.trim()}
                className="btn btn-primary px-8 py-3 magic-glow"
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
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
