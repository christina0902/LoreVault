'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { 
  ArrowLeft, 
  Loader2, 
  Save, 
  Sparkles, 
  Plus, 
  X, 
  Trash2,
  Link as LinkIcon,
  Users,
  MapPin,
  Shield,
  Package
} from 'lucide-react';
import type { Entity, EntityType, World, Relationship, AIExpandResult } from '@/types/database';

interface EntityEditorProps {
  worldId: string;
  world: World;
  entityType: EntityType;
  entity?: Entity;
  allEntities: Entity[];
  relationships?: Relationship[];
}

const entityTypeConfig = {
  character: { icon: Users, color: 'var(--entity-character)', label: 'Character' },
  location: { icon: MapPin, color: 'var(--entity-location)', label: 'Location' },
  faction: { icon: Shield, color: 'var(--entity-faction)', label: 'Faction' },
  item: { icon: Package, color: 'var(--entity-item)', label: 'Item' },
};

export function EntityEditor({ 
  worldId, 
  world, 
  entityType, 
  entity, 
  allEntities,
  relationships = []
}: EntityEditorProps) {
  const router = useRouter();
  const config = entityTypeConfig[entityType];
  const Icon = config.icon;

  const [name, setName] = useState(entity?.name || '');
  const [description, setDescription] = useState(entity?.description || '');
  const [tags, setTags] = useState<string[]>(entity?.tags || []);
  const [newTag, setNewTag] = useState('');
  const [secrets, setSecrets] = useState<string[]>(entity?.secrets || []);
  const [plotHooks, setPlotHooks] = useState<string[]>(entity?.plot_hooks || []);
  const [attributes, setAttributes] = useState<Record<string, string>>(
    (entity?.attributes as Record<string, string>) || {}
  );
  const [newAttrKey, setNewAttrKey] = useState('');
  const [newAttrValue, setNewAttrValue] = useState('');

  // Relationships
  const [entityRelationships, setEntityRelationships] = useState<Array<{
    id?: string;
    toEntityId: string;
    label: string;
    isNew?: boolean;
  }>>(
    relationships
      .filter(r => r.from_entity_id === entity?.id)
      .map(r => ({
        id: r.id,
        toEntityId: r.to_entity_id,
        label: r.label,
      }))
  );
  const [showRelationshipForm, setShowRelationshipForm] = useState(false);
  const [newRelToEntity, setNewRelToEntity] = useState('');
  const [newRelLabel, setNewRelLabel] = useState('');

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [expanding, setExpanding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const isEditing = !!entity;

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleAddAttribute = () => {
    if (newAttrKey.trim()) {
      setAttributes({ ...attributes, [newAttrKey.trim()]: newAttrValue });
      setNewAttrKey('');
      setNewAttrValue('');
    }
  };

  const handleRemoveAttribute = (key: string) => {
    const { [key]: _, ...rest } = attributes;
    setAttributes(rest);
  };

  const handleAddRelationship = () => {
    if (newRelToEntity && newRelLabel.trim()) {
      setEntityRelationships([
        ...entityRelationships,
        { toEntityId: newRelToEntity, label: newRelLabel.trim(), isNew: true }
      ]);
      setNewRelToEntity('');
      setNewRelLabel('');
      setShowRelationshipForm(false);
    }
  };

  const handleRemoveRelationship = (index: number) => {
    setEntityRelationships(entityRelationships.filter((_, i) => i !== index));
  };

  const handleAIExpand = async () => {
    setExpanding(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/expand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: {
            id: entity?.id,
            type: entityType,
            name,
            tags,
            description,
            attributes,
          },
          world,
          existingEntities: allEntities,
        }),
      });

      if (!response.ok) {
        throw new Error('AI expansion failed');
      }

      const result: AIExpandResult = await response.json();
      
      setDescription(result.enriched_description);
      setPlotHooks(result.plot_hooks);
      setSecrets(result.secrets);
    } catch (err) {
      setError('AI expansion failed. Please try again.');
    } finally {
      setExpanding(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) return;
    
    setSaving(true);
    setError(null);

    const supabase = createClient();

    try {
      let entityId = entity?.id;

      if (isEditing) {
        // Update existing entity
        const { error } = await supabase
          .from('entities')
          .update({
            name,
            description: description || null,
            tags,
            secrets,
            plot_hooks: plotHooks,
            attributes,
          })
          .eq('id', entity.id);

        if (error) throw error;
      } else {
        // Create new entity
        const { data, error } = await supabase
          .from('entities')
          .insert({
            world_id: worldId,
            type: entityType,
            name,
            description: description || null,
            tags,
            secrets,
            plot_hooks: plotHooks,
            attributes,
          })
          .select()
          .single();

        if (error) throw error;
        entityId = data.id;
      }

      // Handle relationships
      if (entityId) {
        // Delete removed relationships
        const existingRelIds = relationships
          .filter(r => r.from_entity_id === entity?.id)
          .map(r => r.id);
        const keptRelIds = entityRelationships
          .filter(r => r.id)
          .map(r => r.id);
        const toDelete = existingRelIds.filter(id => !keptRelIds.includes(id));
        
        if (toDelete.length > 0) {
          await supabase
            .from('relationships')
            .delete()
            .in('id', toDelete);
        }

        // Add new relationships
        const newRels = entityRelationships
          .filter(r => r.isNew)
          .map(r => ({
            world_id: worldId,
            from_entity_id: entityId!,
            to_entity_id: r.toEntityId,
            label: r.label,
          }));

        if (newRels.length > 0) {
          await supabase.from('relationships').insert(newRels);
        }
      }

      router.push(`/worlds/${worldId}/${entityType}s/${entityId}`);
      router.refresh();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save';
      setError(errorMessage);
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!entity) return;
    
    setDeleting(true);
    const supabase = createClient();

    const { error } = await supabase
      .from('entities')
      .delete()
      .eq('id', entity.id);

    if (error) {
      setError(error.message);
      setDeleting(false);
    } else {
      router.push(`/worlds/${worldId}/${entityType}s`);
      router.refresh();
    }
  };

  const otherEntities = allEntities.filter(e => e.id !== entity?.id);

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <Link 
          href={isEditing ? `/worlds/${worldId}/${entityType}s/${entity.id}` : `/worlds/${worldId}/${entityType}s`}
          className="inline-flex items-center gap-2 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] mb-4 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {isEditing ? entity.name : config.label + 's'}
        </Link>
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: config.color }}
          >
            <Icon className="h-5 w-5 text-white" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
            {isEditing ? `Edit ${config.label}` : `New ${config.label}`}
          </h1>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-6">
          <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4">
            Basic Information
          </h2>

          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-[var(--color-ink)] mb-2">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-3 bg-[var(--color-parchment)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent"
                placeholder={`Enter ${config.label.toLowerCase()} name...`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-ink)] mb-2">
                Tags
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {tags.map((tag) => (
                  <span 
                    key={tag}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-[var(--color-parchment-dark)] rounded-full text-sm"
                  >
                    {tag}
                    <button 
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                  className="flex-1 px-4 py-2 bg-[var(--color-parchment)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent text-sm"
                  placeholder="Add a tag..."
                />
                <button 
                  type="button" 
                  onClick={handleAddTag}
                  className="btn btn-secondary"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-[var(--color-ink)]">
              Description
            </h2>
            <button
              type="button"
              onClick={handleAIExpand}
              disabled={expanding || !name.trim()}
              className="btn btn-secondary text-sm"
            >
              {expanding ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Expanding...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-[var(--color-gold)]" />
                  AI Expand
                </>
              )}
            </button>
          </div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={6}
            className="w-full px-4 py-3 bg-[var(--color-parchment)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent resize-y"
            placeholder={`Describe this ${config.label.toLowerCase()}...`}
          />
        </div>

        {/* Attributes */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-6">
          <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4">
            Attributes
          </h2>

          {Object.entries(attributes).length > 0 && (
            <div className="space-y-2 mb-4">
              {Object.entries(attributes).map(([key, value]) => (
                <div key={key} className="flex items-center gap-2 p-3 bg-[var(--color-parchment)] rounded-lg">
                  <span className="font-medium text-sm min-w-[100px]">{key}:</span>
                  <span className="flex-1 text-sm">{value}</span>
                  <button 
                    type="button"
                    onClick={() => handleRemoveAttribute(key)}
                    className="text-[var(--color-ink-muted)] hover:text-red-500"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <input
              type="text"
              value={newAttrKey}
              onChange={(e) => setNewAttrKey(e.target.value)}
              className="w-1/3 px-4 py-2 bg-[var(--color-parchment)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent text-sm"
              placeholder="Attribute name"
            />
            <input
              type="text"
              value={newAttrValue}
              onChange={(e) => setNewAttrValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAttribute())}
              className="flex-1 px-4 py-2 bg-[var(--color-parchment)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent text-sm"
              placeholder="Value"
            />
            <button 
              type="button" 
              onClick={handleAddAttribute}
              className="btn btn-secondary"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Secrets */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-6">
          <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4">
            Secrets
          </h2>
          <p className="text-sm text-[var(--color-ink-muted)] mb-4">
            Hidden information about this {config.label.toLowerCase()} that may be revealed later.
          </p>
          
          <div className="space-y-3">
            {secrets.map((secret, index) => (
              <div key={index} className="flex items-start gap-2">
                <textarea
                  value={secret}
                  onChange={(e) => {
                    const newSecrets = [...secrets];
                    newSecrets[index] = e.target.value;
                    setSecrets(newSecrets);
                  }}
                  rows={2}
                  className="flex-1 px-4 py-2 bg-[var(--color-parchment)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent text-sm resize-none"
                />
                <button 
                  type="button"
                  onClick={() => setSecrets(secrets.filter((_, i) => i !== index))}
                  className="text-[var(--color-ink-muted)] hover:text-red-500 mt-2"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button 
              type="button"
              onClick={() => setSecrets([...secrets, ''])}
              className="btn btn-secondary text-sm w-full"
            >
              <Plus className="h-4 w-4" />
              Add Secret
            </button>
          </div>
        </div>

        {/* Plot Hooks */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-6">
          <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4">
            Plot Hooks
          </h2>
          <p className="text-sm text-[var(--color-ink-muted)] mb-4">
            Story opportunities involving this {config.label.toLowerCase()}.
          </p>
          
          <div className="space-y-3">
            {plotHooks.map((hook, index) => (
              <div key={index} className="flex items-start gap-2">
                <textarea
                  value={hook}
                  onChange={(e) => {
                    const newHooks = [...plotHooks];
                    newHooks[index] = e.target.value;
                    setPlotHooks(newHooks);
                  }}
                  rows={2}
                  className="flex-1 px-4 py-2 bg-[var(--color-parchment)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent text-sm resize-none"
                />
                <button 
                  type="button"
                  onClick={() => setPlotHooks(plotHooks.filter((_, i) => i !== index))}
                  className="text-[var(--color-ink-muted)] hover:text-red-500 mt-2"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button 
              type="button"
              onClick={() => setPlotHooks([...plotHooks, ''])}
              className="btn btn-secondary text-sm w-full"
            >
              <Plus className="h-4 w-4" />
              Add Plot Hook
            </button>
          </div>
        </div>

        {/* Relationships */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-6">
          <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4">
            <LinkIcon className="inline h-5 w-5 mr-2" />
            Relationships
          </h2>
          
          {entityRelationships.length > 0 && (
            <div className="space-y-2 mb-4">
              {entityRelationships.map((rel, index) => {
                const targetEntity = allEntities.find(e => e.id === rel.toEntityId);
                if (!targetEntity) return null;
                const targetConfig = entityTypeConfig[targetEntity.type];
                const TargetIcon = targetConfig.icon;
                
                return (
                  <div key={index} className="flex items-center gap-3 p-3 bg-[var(--color-parchment)] rounded-lg">
                    <span className="text-sm font-medium text-[var(--color-gold-dark)]">
                      {rel.label}
                    </span>
                    <span className="text-[var(--color-ink-muted)]">→</span>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-6 h-6 rounded flex items-center justify-center"
                        style={{ backgroundColor: targetConfig.color }}
                      >
                        <TargetIcon className="h-3 w-3 text-white" />
                      </div>
                      <span className="text-sm">{targetEntity.name}</span>
                    </div>
                    <button 
                      type="button"
                      onClick={() => handleRemoveRelationship(index)}
                      className="ml-auto text-[var(--color-ink-muted)] hover:text-red-500"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {showRelationshipForm ? (
            <div className="bg-[var(--color-parchment)] p-4 rounded-lg space-y-3">
              <div>
                <label className="block text-sm font-medium text-[var(--color-ink)] mb-1">
                  Relationship Label
                </label>
                <input
                  type="text"
                  value={newRelLabel}
                  onChange={(e) => setNewRelLabel(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent text-sm"
                  placeholder="e.g., mentor of, located in, member of"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--color-ink)] mb-1">
                  Target Entity
                </label>
                <select
                  value={newRelToEntity}
                  onChange={(e) => setNewRelToEntity(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent text-sm"
                >
                  <option value="">Select an entity...</option>
                  {otherEntities.map((e) => (
                    <option key={e.id} value={e.id}>
                      [{e.type}] {e.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <button 
                  type="button"
                  onClick={handleAddRelationship}
                  disabled={!newRelToEntity || !newRelLabel.trim()}
                  className="btn btn-primary text-sm"
                >
                  Add Relationship
                </button>
                <button 
                  type="button"
                  onClick={() => {
                    setShowRelationshipForm(false);
                    setNewRelToEntity('');
                    setNewRelLabel('');
                  }}
                  className="btn btn-secondary text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button 
              type="button"
              onClick={() => setShowRelationshipForm(true)}
              disabled={otherEntities.length === 0}
              className="btn btn-secondary text-sm w-full"
            >
              <Plus className="h-4 w-4" />
              Add Relationship
            </button>
          )}

          {otherEntities.length === 0 && (
            <p className="text-sm text-[var(--color-ink-muted)] mt-2">
              Create more entities to add relationships.
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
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
                  {isEditing ? 'Save Changes' : `Create ${config.label}`}
                </>
              )}
            </button>
            <Link 
              href={isEditing ? `/worlds/${worldId}/${entityType}s/${entity.id}` : `/worlds/${worldId}/${entityType}s`}
              className="btn btn-secondary"
            >
              Cancel
            </Link>
          </div>

          {isEditing && (
            <>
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
                  <span className="text-sm text-red-600">Delete this {config.label.toLowerCase()}?</span>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="btn btn-danger text-sm"
                  >
                    {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Yes, Delete'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(false)}
                    className="btn btn-secondary text-sm"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
