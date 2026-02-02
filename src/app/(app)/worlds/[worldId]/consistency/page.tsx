'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Sidebar } from '@/components/Sidebar';
import { 
  ArrowLeft, 
  Loader2, 
  AlertTriangle, 
  AlertCircle, 
  Lightbulb,
  CheckCircle,
  RefreshCw
} from 'lucide-react';
import type { World, Entity, TimelineEvent, ConsistencyWarning } from '@/types/database';

interface ConsistencyPageProps {
  params: Promise<{ worldId: string }>;
}

export default function ConsistencyPage({ params }: ConsistencyPageProps) {
  const { worldId } = use(params);
  
  const [world, setWorld] = useState<World | null>(null);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [warnings, setWarnings] = useState<ConsistencyWarning[]>([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [hasChecked, setHasChecked] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();
      
      const [worldRes, entitiesRes, eventsRes] = await Promise.all([
        supabase.from('worlds').select('*').eq('id', worldId).single(),
        supabase.from('entities').select('*').eq('world_id', worldId),
        supabase.from('events').select('*').eq('world_id', worldId).order('sort_order'),
      ]);
      
      setWorld(worldRes.data);
      setEntities(entitiesRes.data || []);
      setEvents(eventsRes.data || []);
      setLoading(false);
    };

    fetchData();
  }, [worldId]);

  const handleCheck = async () => {
    if (!world) return;
    
    setChecking(true);
    
    try {
      const response = await fetch('/api/ai/consistency', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ world, entities, events }),
      });

      if (response.ok) {
        const data = await response.json();
        setWarnings(data.warnings || []);
        setHasChecked(true);
      }
    } catch (error) {
      console.error('Consistency check failed:', error);
    } finally {
      setChecking(false);
    }
  };

  const getWarningIcon = (type: string) => {
    switch (type) {
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-amber-500" />;
      case 'suggestion':
      default:
        return <Lightbulb className="h-5 w-5 text-blue-500" />;
    }
  };

  const getWarningStyle = (type: string) => {
    switch (type) {
      case 'error':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-amber-50 border-amber-200';
      case 'suggestion':
      default:
        return 'bg-blue-50 border-blue-200';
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
    return null;
  }

  return (
    <div className="flex">
      <Sidebar worldId={world.id} worldName={world.name} />
      
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-3xl">
          {/* Header */}
          <div className="mb-8">
            <Link 
              href={`/worlds/${worldId}`}
              className="inline-flex items-center gap-2 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] mb-4 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to World
            </Link>
            
            <div className="flex items-start justify-between">
              <div>
                <h1 className="font-display text-3xl font-semibold text-[var(--color-ink)]">
                  Consistency Check
                </h1>
                <p className="text-[var(--color-ink-muted)] mt-1">
                  Analyze your world for inconsistencies and opportunities
                </p>
              </div>
              
              <button
                onClick={handleCheck}
                disabled={checking}
                className="btn btn-primary"
              >
                {checking ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : hasChecked ? (
                  <>
                    <RefreshCw className="h-5 w-5" />
                    Check Again
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-5 w-5" />
                    Run Check
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-xl border border-[var(--border)] p-4 text-center">
              <p className="text-2xl font-display font-semibold text-[var(--color-ink)]">
                {entities.length}
              </p>
              <p className="text-sm text-[var(--color-ink-muted)]">Entities</p>
            </div>
            <div className="bg-white rounded-xl border border-[var(--border)] p-4 text-center">
              <p className="text-2xl font-display font-semibold text-[var(--color-ink)]">
                {events.length}
              </p>
              <p className="text-sm text-[var(--color-ink-muted)]">Events</p>
            </div>
            <div className="bg-white rounded-xl border border-[var(--border)] p-4 text-center">
              <p className="text-2xl font-display font-semibold text-[var(--color-ink)]">
                {hasChecked ? warnings.length : '—'}
              </p>
              <p className="text-sm text-[var(--color-ink-muted)]">Issues Found</p>
            </div>
          </div>

          {/* Initial State */}
          {!hasChecked && !checking && (
            <div className="bg-white rounded-xl border border-[var(--border)] p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-[var(--color-parchment-dark)] flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="h-8 w-8 text-[var(--color-ink-muted)]" />
              </div>
              <h2 className="font-display text-xl font-semibold text-[var(--color-ink)] mb-2">
                Ready to Analyze
              </h2>
              <p className="text-[var(--color-ink-muted)] max-w-md mx-auto mb-6">
                The consistency checker will analyze your entities and timeline for logical inconsistencies, missing connections, and suggestions.
              </p>
              <button onClick={handleCheck} className="btn btn-primary">
                <AlertTriangle className="h-5 w-5" />
                Run Consistency Check
              </button>
            </div>
          )}

          {/* Results */}
          {hasChecked && warnings.length > 0 && (
            <div className="space-y-4">
              {warnings.map((warning, index) => (
                <div
                  key={index}
                  className={`rounded-xl border p-4 flex items-start gap-4 animate-fade-in opacity-0 ${getWarningStyle(warning.type)}`}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  {getWarningIcon(warning.type)}
                  <div className="flex-1">
                    <p className="text-[var(--color-ink)]">{warning.message}</p>
                    {warning.entities && warning.entities.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {warning.entities.map(id => {
                          const entity = entities.find(e => e.id === id);
                          if (!entity) return null;
                          return (
                            <Link
                              key={id}
                              href={`/worlds/${worldId}/${entity.type}s/${entity.id}`}
                              className="text-sm text-[var(--color-gold-dark)] hover:underline"
                            >
                              {entity.name}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* All Clear */}
          {hasChecked && warnings.length === 0 && (
            <div className="bg-green-50 rounded-xl border border-green-200 p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="font-display text-xl font-semibold text-green-800 mb-2">
                Looking Good!
              </h2>
              <p className="text-green-700 max-w-md mx-auto">
                No issues found in your world. Keep building!
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
