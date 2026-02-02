'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Sidebar } from '@/components/Sidebar';
import { generateMarkdownExport } from '@/lib/export';
import { 
  ArrowLeft, 
  Loader2, 
  FileText,
  Download,
  Copy,
  Check
} from 'lucide-react';
import type { World, Entity, Relationship, TimelineEvent } from '@/types/database';

interface ExportPageProps {
  params: Promise<{ worldId: string }>;
}

export default function ExportPage({ params }: ExportPageProps) {
  const { worldId } = use(params);
  
  const [world, setWorld] = useState<World | null>(null);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [markdown, setMarkdown] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();
      
      const { data: worldData } = await supabase.from('worlds').select('*').eq('id', worldId).single();
      const { data: entitiesData } = await supabase.from('entities').select('*').eq('world_id', worldId).order('type').order('name');
      const { data: relationshipsData } = await supabase.from('relationships').select('*').eq('world_id', worldId);
      const { data: eventsData } = await supabase.from('events').select('*').eq('world_id', worldId).order('sort_order');
      
      const fetchedWorld = worldData as World | null;
      const fetchedEntities = (entitiesData || []) as Entity[];
      const fetchedRelationships = (relationshipsData || []) as Relationship[];
      const fetchedEvents = (eventsData || []) as TimelineEvent[];
      
      setWorld(fetchedWorld);
      setEntities(fetchedEntities);
      setRelationships(fetchedRelationships);
      setEvents(fetchedEvents);
      
      if (fetchedWorld) {
        const md = generateMarkdownExport({
          world: fetchedWorld,
          entities: fetchedEntities,
          relationships: fetchedRelationships,
          events: fetchedEvents,
        });
        setMarkdown(md);
      }
      
      setLoading(false);
    };

    fetchData();
  }, [worldId]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${world?.name.toLowerCase().replace(/\s+/g, '-')}-world-bible.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
        <div className="max-w-4xl">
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
                  Export World Bible
                </h1>
                <p className="text-[var(--color-ink-muted)] mt-1">
                  Download your world as a formatted Markdown document
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={handleCopy}
                  className="btn btn-secondary"
                >
                  {copied ? (
                    <>
                      <Check className="h-5 w-5 text-green-600" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-5 w-5" />
                      Copy
                    </>
                  )}
                </button>
                <button
                  onClick={handleDownload}
                  className="btn btn-primary"
                >
                  <Download className="h-5 w-5" />
                  Download .md
                </button>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl border border-[var(--border)] p-4 text-center">
              <p className="text-2xl font-display font-semibold text-[var(--color-ink)]">
                {entities.filter(e => e.type === 'character').length}
              </p>
              <p className="text-sm text-[var(--color-ink-muted)]">Characters</p>
            </div>
            <div className="bg-white rounded-xl border border-[var(--border)] p-4 text-center">
              <p className="text-2xl font-display font-semibold text-[var(--color-ink)]">
                {entities.filter(e => e.type === 'location').length}
              </p>
              <p className="text-sm text-[var(--color-ink-muted)]">Locations</p>
            </div>
            <div className="bg-white rounded-xl border border-[var(--border)] p-4 text-center">
              <p className="text-2xl font-display font-semibold text-[var(--color-ink)]">
                {entities.filter(e => e.type === 'faction').length + entities.filter(e => e.type === 'item').length}
              </p>
              <p className="text-sm text-[var(--color-ink-muted)]">Factions & Items</p>
            </div>
            <div className="bg-white rounded-xl border border-[var(--border)] p-4 text-center">
              <p className="text-2xl font-display font-semibold text-[var(--color-ink)]">
                {events.length}
              </p>
              <p className="text-sm text-[var(--color-ink-muted)]">Events</p>
            </div>
          </div>

          {/* Preview */}
          <div className="bg-white rounded-xl border border-[var(--border)] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] bg-[var(--color-parchment)]">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[var(--color-ink-muted)]" />
                <span className="font-medium text-[var(--color-ink)]">
                  {world.name.toLowerCase().replace(/\s+/g, '-')}-world-bible.md
                </span>
              </div>
              <span className="text-sm text-[var(--color-ink-muted)]">
                {(markdown.length / 1024).toFixed(1)} KB
              </span>
            </div>
            <div className="p-6 max-h-[600px] overflow-y-auto">
              <pre className="whitespace-pre-wrap text-sm font-mono text-[var(--color-ink)] leading-relaxed">
                {markdown}
              </pre>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
