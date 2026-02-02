'use client';

import Link from 'next/link';
import { 
  ArrowLeft, 
  Edit, 
  Users, 
  MapPin, 
  Shield, 
  Package,
  Link as LinkIcon,
  Eye,
  Lightbulb,
  Clock
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Entity, EntityType, Relationship, TimelineEvent } from '@/types/database';

interface EntityDetailProps {
  worldId: string;
  entity: Entity;
  entityType: EntityType;
  allEntities: Entity[];
  relationships: Relationship[];
  events: TimelineEvent[];
}

const entityTypeConfig = {
  character: { icon: Users, color: 'var(--entity-character)', label: 'Character' },
  location: { icon: MapPin, color: 'var(--entity-location)', label: 'Location' },
  faction: { icon: Shield, color: 'var(--entity-faction)', label: 'Faction' },
  item: { icon: Package, color: 'var(--entity-item)', label: 'Item' },
};

export function EntityDetail({ 
  worldId, 
  entity, 
  entityType,
  allEntities,
  relationships,
  events
}: EntityDetailProps) {
  const config = entityTypeConfig[entityType];
  const Icon = config.icon;

  const outgoingRelationships = relationships.filter(r => r.from_entity_id === entity.id);
  const incomingRelationships = relationships.filter(r => r.to_entity_id === entity.id);
  const linkedEvents = events.filter(e => e.entity_ids?.includes(entity.id));

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <Link 
          href={`/worlds/${worldId}/${entityType}s`}
          className="inline-flex items-center gap-2 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] mb-4 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {config.label}s
        </Link>
        
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div 
              className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: config.color }}
            >
              <Icon className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="font-display text-3xl font-semibold text-[var(--color-ink)]">
                {entity.name}
              </h1>
              {entity.tags && entity.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {entity.tags.map((tag) => (
                    <span 
                      key={tag}
                      className="text-sm px-3 py-1 bg-[var(--color-parchment-dark)] rounded-full text-[var(--color-ink-muted)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <p className="text-sm text-[var(--color-ink-muted)] mt-2">
                Created {formatDistanceToNow(new Date(entity.created_at), { addSuffix: true })}
                {entity.updated_at !== entity.created_at && (
                  <> • Updated {formatDistanceToNow(new Date(entity.updated_at), { addSuffix: true })}</>
                )}
              </p>
            </div>
          </div>
          
          <Link 
            href={`/worlds/${worldId}/${entityType}s/${entity.id}/edit`}
            className="btn btn-primary"
          >
            <Edit className="h-4 w-4" />
            Edit
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          {entity.description && (
            <div className="bg-white rounded-xl border border-[var(--border)] p-6">
              <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4">
                Description
              </h2>
              <div className="prose-lore text-[var(--color-ink)]">
                {entity.description.split('\n\n').map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            </div>
          )}

          {/* Attributes */}
          {entity.attributes && typeof entity.attributes === 'object' && Object.keys(entity.attributes).length > 0 && (
            <div className="bg-white rounded-xl border border-[var(--border)] p-6">
              <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4">
                Attributes
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {Object.entries(entity.attributes as Record<string, string>).map(([key, value]) => (
                  <div key={key} className="p-3 bg-[var(--color-parchment)] rounded-lg">
                    <p className="text-xs text-[var(--color-ink-muted)] uppercase tracking-wide">
                      {key}
                    </p>
                    <p className="font-medium text-[var(--color-ink)]">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Secrets */}
          {entity.secrets && entity.secrets.length > 0 && (
            <div className="bg-white rounded-xl border border-[var(--border)] p-6">
              <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4 flex items-center gap-2">
                <Eye className="h-5 w-5 text-[var(--color-crimson)]" />
                Secrets
              </h2>
              <div className="space-y-3">
                {entity.secrets.map((secret, i) => (
                  <div key={i} className="p-4 bg-red-50 border border-red-100 rounded-lg">
                    <p className="text-[var(--color-ink)]">{secret}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Plot Hooks */}
          {entity.plot_hooks && entity.plot_hooks.length > 0 && (
            <div className="bg-white rounded-xl border border-[var(--border)] p-6">
              <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4 flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-[var(--color-gold)]" />
                Plot Hooks
              </h2>
              <div className="space-y-3">
                {entity.plot_hooks.map((hook, i) => (
                  <div key={i} className="p-4 bg-amber-50 border border-amber-100 rounded-lg">
                    <p className="text-[var(--color-ink)]">{hook}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Relationships */}
          <div className="bg-white rounded-xl border border-[var(--border)] p-6">
            <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4 flex items-center gap-2">
              <LinkIcon className="h-5 w-5" />
              Relationships
            </h2>

            {outgoingRelationships.length === 0 && incomingRelationships.length === 0 ? (
              <p className="text-sm text-[var(--color-ink-muted)]">
                No relationships defined yet.
              </p>
            ) : (
              <div className="space-y-4">
                {outgoingRelationships.length > 0 && (
                  <div>
                    <p className="text-xs text-[var(--color-ink-muted)] uppercase tracking-wide mb-2">
                      Connections
                    </p>
                    <div className="space-y-2">
                      {outgoingRelationships.map((rel) => {
                        const target = allEntities.find(e => e.id === rel.to_entity_id);
                        if (!target) return null;
                        const targetConfig = entityTypeConfig[target.type];
                        const TargetIcon = targetConfig.icon;
                        
                        return (
                          <Link
                            key={rel.id}
                            href={`/worlds/${worldId}/${target.type}s/${target.id}`}
                            className="flex items-center gap-2 p-2 rounded-lg hover:bg-[var(--color-parchment)] transition-colors"
                          >
                            <div 
                              className="w-6 h-6 rounded flex items-center justify-center"
                              style={{ backgroundColor: targetConfig.color }}
                            >
                              <TargetIcon className="h-3 w-3 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-[var(--color-ink)] truncate">
                                {target.name}
                              </p>
                              <p className="text-xs text-[var(--color-gold-dark)]">
                                {rel.label}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {incomingRelationships.length > 0 && (
                  <div>
                    <p className="text-xs text-[var(--color-ink-muted)] uppercase tracking-wide mb-2">
                      Connected By
                    </p>
                    <div className="space-y-2">
                      {incomingRelationships.map((rel) => {
                        const source = allEntities.find(e => e.id === rel.from_entity_id);
                        if (!source) return null;
                        const sourceConfig = entityTypeConfig[source.type];
                        const SourceIcon = sourceConfig.icon;
                        
                        return (
                          <Link
                            key={rel.id}
                            href={`/worlds/${worldId}/${source.type}s/${source.id}`}
                            className="flex items-center gap-2 p-2 rounded-lg hover:bg-[var(--color-parchment)] transition-colors"
                          >
                            <div 
                              className="w-6 h-6 rounded flex items-center justify-center"
                              style={{ backgroundColor: sourceConfig.color }}
                            >
                              <SourceIcon className="h-3 w-3 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-[var(--color-ink)] truncate">
                                {source.name}
                              </p>
                              <p className="text-xs text-[var(--color-ink-muted)]">
                                {rel.label} this
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Timeline Events */}
          <div className="bg-white rounded-xl border border-[var(--border)] p-6">
            <h2 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Timeline
            </h2>

            {linkedEvents.length === 0 ? (
              <p className="text-sm text-[var(--color-ink-muted)]">
                Not mentioned in any events.
              </p>
            ) : (
              <div className="space-y-3">
                {linkedEvents.map((event) => (
                  <Link
                    key={event.id}
                    href={`/worlds/${worldId}/timeline/${event.id}`}
                    className="block p-3 rounded-lg hover:bg-[var(--color-parchment)] transition-colors"
                  >
                    <p className="text-xs text-[var(--color-gold-dark)] font-medium">
                      {event.date_label}
                    </p>
                    <p className="text-sm font-medium text-[var(--color-ink)]">
                      {event.title}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
