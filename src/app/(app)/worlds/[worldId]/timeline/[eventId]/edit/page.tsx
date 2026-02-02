'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Sidebar } from '@/components/Sidebar';
import { ArrowLeft, Loader2, Save, Trash2, Clock, Users, MapPin, Shield, Package, X } from 'lucide-react';
import type { World, Entity, TimelineEvent, EntityType } from '@/types/database';

interface EditEventPageProps {
  params: Promise<{ worldId: string; eventId: string }>;
}

const entityTypeConfig = {
  character: { icon: Users, color: 'var(--entity-character)' },
  location: { icon: MapPin, color: 'var(--entity-location)' },
  faction: { icon: Shield, color: 'var(--entity-faction)' },
  item: { icon: Package, color: 'var(--entity-item)' },
};

export default function EditEventPage({ params }: EditEventPageProps) {
  const { worldId, eventId } = use(params);
  const router = useRouter();
  
  const [world, setWorld] = useState<World | null>(null);
  const [event, setEvent] = useState<TimelineEvent | null>(null);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [dateLabel, setDateLabel] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [linkedEntityIds, setLinkedEntityIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();
      
      const [worldRes, eventRes, entitiesRes] = await Promise.all([
        supabase.from('worlds').select('*').eq('id', worldId).single(),
        supabase.from('events').select('*').eq('id', eventId).single(),
        supabase.from('entities').select('*').eq('world_id', worldId).order('name'),
      ]);
      
      setWorld(worldRes.data);
      setEvent(eventRes.data);
      setEntities(entitiesRes.data || []);
      
      if (eventRes.data) {
        setDateLabel(eventRes.data.date_label);
        setTitle(eventRes.data.title);
        setDescription(eventRes.data.description || '');
        setLinkedEntityIds(eventRes.data.entity_ids || []);
      }
      
      setLoading(false);
    };

    fetchData();
  }, [worldId, eventId]);

  const handleToggleEntity = (entityId: string) => {
    setLinkedEntityIds(prev => 
      prev.includes(entityId)
        ? prev.filter(id => id !== entityId)
        : [...prev, entityId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dateLabel.trim()) return;
    
    setSaving(true);
    setError(null);

    const supabase = createClient();

    const { error } = await supabase
      .from('events')
      .update({
        date_label: dateLabel,
        title,
        description: description || null,
        entity_ids: linkedEntityIds,
      })
      .eq('id', eventId);

    if (error) {
      setError(error.message);
      setSaving(false);
    } else {
      router.push(`/worlds/${worldId}/timeline/${eventId}`);
      router.refresh();
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    const supabase = createClient();

    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', eventId);

    if (error) {
      setError(error.message);
      setDeleting(false);
    } else {
      router.push(`/worlds/${worldId}/timeline`);
      router.refresh();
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

  if (!world || !event) {
    return null;
  }

  return (
    <div className="flex">
      <Sidebar worldId={world.id} worldName={world.name} />
      
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-2xl">
          {/* Header */}
          <div className="mb-8">
            <Link 
              href={`/worlds/${worldId}/timeline/${eventId}`}
              className="inline-flex items-center gap-2 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] mb-4 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Event
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[var(--color-ink)] flex items-center justify-center">
                <Clock className="h-5 w-5 text-[var(--color-gold)]" />
              </div>
              <h1 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
                Edit Event
              </h1>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="bg-white rounded-xl border border-[var(--border)] p-6">
              <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4">
                Event Details
              </h2>

              <div className="space-y-4">
                <div>
                  <label htmlFor="dateLabel" className="block text-sm font-medium text-[var(--color-ink)] mb-2">
                    Date/Era <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="dateLabel"
                    type="text"
                    value={dateLabel}
                    onChange={(e) => setDateLabel(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-[var(--color-parchment)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent"
                  />
                </div>

                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-[var(--color-ink)] mb-2">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-[var(--color-parchment)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent"
                  />
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-[var(--color-ink)] mb-2">
                    Description
                  </label>
                  <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 bg-[var(--color-parchment)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent resize-y"
                  />
                </div>
              </div>
            </div>

            {/* Linked Entities */}
            <div className="bg-white rounded-xl border border-[var(--border)] p-6">
              <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4">
                Linked Entities
              </h2>

              {linkedEntityIds.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {linkedEntityIds.map(id => {
                    const entity = entities.find(e => e.id === id);
                    if (!entity) return null;
                    const config = entityTypeConfig[entity.type as EntityType];
                    const Icon = config.icon;
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--color-parchment-dark)] rounded-full text-sm"
                      >
                        <Icon className="h-3.5 w-3.5" style={{ color: config.color }} />
                        {entity.name}
                        <button
                          type="button"
                          onClick={() => handleToggleEntity(id)}
                          className="ml-1 hover:text-red-500"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}

              <div className="max-h-64 overflow-y-auto border border-[var(--border)] rounded-lg">
                {entities.map(entity => {
                  const config = entityTypeConfig[entity.type as EntityType];
                  const Icon = config.icon;
                  const isSelected = linkedEntityIds.includes(entity.id);
                  
                  return (
                    <button
                      key={entity.id}
                      type="button"
                      onClick={() => handleToggleEntity(entity.id)}
                      className={`w-full flex items-center gap-3 p-3 text-left border-b last:border-b-0 transition-colors ${
                        isSelected 
                          ? 'bg-[var(--color-gold-light)] bg-opacity-20' 
                          : 'hover:bg-[var(--color-parchment)]'
                      }`}
                    >
                      <div 
                        className="w-8 h-8 rounded flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: config.color }}
                      >
                        <Icon className="h-4 w-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-[var(--color-ink)] truncate">
                          {entity.name}
                        </p>
                        <p className="text-xs text-[var(--color-ink-muted)]">
                          {entity.type}
                        </p>
                      </div>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-[var(--color-gold)] flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={saving || !title.trim() || !dateLabel.trim()}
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
                <Link href={`/worlds/${worldId}/timeline/${eventId}`} className="btn btn-secondary">
                  Cancel
                </Link>
              </div>

              {!showDeleteConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="btn btn-ghost text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-5 w-5" />
                  Delete
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-red-600">Delete this event?</span>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="btn btn-danger text-sm"
                  >
                    {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Yes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(false)}
                    className="btn btn-secondary text-sm"
                  >
                    No
                  </button>
                </div>
              )}
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
