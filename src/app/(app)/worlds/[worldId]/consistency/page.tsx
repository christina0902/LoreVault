'use client';

import { useState, use } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/Sidebar';
import { createClient } from '@/lib/supabase/client';
import { 
  AlertCircle, 
  Sparkles, 
  Loader2, 
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  Lightbulb,
  RefreshCw
} from 'lucide-react';

interface ConsistencyResult {
  warnings: Array<{ type: string; message: string; entities?: string[] }>;
  suggestions: Array<{ type: string; message: string }>;
}

export default function ConsistencyPage({ params }: { params: Promise<{ worldId: string }> }) {
  const { worldId } = use(params);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ConsistencyResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [worldName, setWorldName] = useState<string>('');

  const runCheck = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Fetch world data
      const supabase = createClient();
      
      const { data: world } = await supabase
        .from('worlds')
        .select('*')
        .eq('id', worldId)
        .single();

      if (world) setWorldName(world.name);

      const { data: entities } = await supabase
        .from('entities')
        .select('*')
        .eq('world_id', worldId);

      const { data: events } = await supabase
        .from('events')
        .select('*')
        .eq('world_id', worldId);

      // Call consistency API
      const response = await fetch('/api/ai/consistency', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          world: world || {},
          entities: entities || [],
          events: events || [],
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to run consistency check');
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar worldId={worldId} worldName={worldName} />
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-3xl mx-auto">
          {/* Back link */}
          <Link 
            href={`/worlds/${worldId}`}
            className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to World
          </Link>

          {/* Header */}
          <div className="text-center mb-10 animate-fade-in-up">
            <div className="w-20 h-20 rounded-2xl bg-[var(--accent-primary)] flex items-center justify-center mx-auto mb-6 shadow-lg">
              <AlertCircle className="h-10 w-10 text-white" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-[var(--text-primary)] mb-3 flex items-center justify-center gap-2">
              Consistency Check
              <Sparkles className="h-6 w-6 text-[var(--accent-primary)] animate-sparkle" />
            </h1>
            <p className="text-[var(--text-muted)] max-w-md mx-auto">
              Let AI analyze your world for inconsistencies, plot holes, and opportunities to enrich your lore.
            </p>
          </div>

          {/* Run Check Button */}
          {!result && !loading && (
            <div className="card p-8 text-center animate-fade-in-up delay-1">
              <button
                onClick={runCheck}
                className="btn btn-primary text-lg px-8 py-4 magic-glow"
              >
                <Sparkles className="h-5 w-5" />
                Run Consistency Check
              </button>
              <p className="text-sm text-[var(--text-muted)] mt-4">
                This will analyze all entities, relationships, and timeline events.
              </p>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="card p-12 text-center animate-fade-in-up">
              <Loader2 className="h-12 w-12 mx-auto text-[var(--accent-primary)] animate-spin mb-4" />
              <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mb-2">
                Analyzing Your World...
              </h3>
              <p className="text-[var(--text-muted)]">
                The AI is reviewing your lore for inconsistencies and opportunities.
              </p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="card p-6 border-red-200 bg-red-50 animate-fade-in-up">
              <div className="flex items-center gap-3 text-red-700">
                <AlertCircle className="h-5 w-5" />
                <p>{error}</p>
              </div>
              <button
                onClick={runCheck}
                className="btn btn-secondary mt-4"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
            </div>
          )}

          {/* Results */}
          {result && (
            <div className="space-y-6 animate-fade-in-up">
              {/* Summary */}
              <div className="card p-6">
                <div className="flex items-center gap-3 mb-2">
                  <CheckCircle className="h-6 w-6 text-green-500" />
                  <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
                    Analysis Complete
                  </h2>
                </div>
                <p className="text-[var(--text-muted)]">
                  Found {result.warnings.length} warnings and {result.suggestions.length} suggestions.
                </p>
                <button
                  onClick={runCheck}
                  className="btn btn-ghost mt-4"
                >
                  <RefreshCw className="h-4 w-4" />
                  Run Again
                </button>
              </div>

              {/* Warnings */}
              {result.warnings.length > 0 && (
                <div className="card p-6">
                  <h3 className="font-serif text-lg font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    Warnings ({result.warnings.length})
                  </h3>
                  <div className="space-y-3">
                    {result.warnings.map((warning, index) => (
                      <div key={index} className="secret-card p-4 rounded-lg">
                        <p className="text-xs font-medium text-[var(--entity-character)] uppercase tracking-wider mb-1">
                          {warning.type}
                        </p>
                        <p className="text-[var(--text-primary)]">{warning.message}</p>
                        {warning.entities && warning.entities.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {warning.entities.map((entity, i) => (
                              <span key={i} className="tag-pill text-xs">{entity}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {result.suggestions.length > 0 && (
                <div className="card p-6">
                  <h3 className="font-serif text-lg font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-[var(--accent-primary)]" />
                    Suggestions ({result.suggestions.length})
                  </h3>
                  <div className="space-y-3">
                    {result.suggestions.map((suggestion, index) => (
                      <div key={index} className="hook-card p-4 rounded-lg">
                        <p className="text-xs font-medium text-[var(--accent-primary)] uppercase tracking-wider mb-1">
                          {suggestion.type}
                        </p>
                        <p className="text-[var(--text-primary)]">{suggestion.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* No issues */}
              {result.warnings.length === 0 && result.suggestions.length === 0 && (
                <div className="card p-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="h-8 w-8 text-green-500" />
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mb-2">
                    Everything Looks Good!
                  </h3>
                  <p className="text-[var(--text-muted)]">
                    No inconsistencies detected. Your world is well-crafted!
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
