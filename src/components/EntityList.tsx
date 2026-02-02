'use client';

import Link from 'next/link';
import { Users, MapPin, Shield, Package, Plus, Search } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Entity, EntityType } from '@/types/database';
import { useState } from 'react';

interface EntityListProps {
  entities: Entity[];
  worldId: string;
  entityType: EntityType;
}

const entityTypeConfig = {
  character: { 
    icon: Users, 
    color: 'var(--entity-character)', 
    label: 'Characters',
    singular: 'Character',
    emptyMessage: 'No characters yet. Create the people who drive your story.',
  },
  location: { 
    icon: MapPin, 
    color: 'var(--entity-location)', 
    label: 'Locations',
    singular: 'Location',
    emptyMessage: 'No locations yet. Create the places where your story unfolds.',
  },
  faction: { 
    icon: Shield, 
    color: 'var(--entity-faction)', 
    label: 'Factions',
    singular: 'Faction',
    emptyMessage: 'No factions yet. Create the groups that shape your world.',
  },
  item: { 
    icon: Package, 
    color: 'var(--entity-item)', 
    label: 'Items',
    singular: 'Item',
    emptyMessage: 'No items yet. Create the artifacts and objects of your world.',
  },
};

export function EntityList({ entities, worldId, entityType }: EntityListProps) {
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  
  const config = entityTypeConfig[entityType];
  const Icon = config.icon;

  // Get all unique tags
  const allTags = [...new Set(entities.flatMap(e => e.tags || []))];

  // Filter entities
  const filteredEntities = entities.filter(entity => {
    const matchesSearch = !search || 
      entity.name.toLowerCase().includes(search.toLowerCase()) ||
      entity.description?.toLowerCase().includes(search.toLowerCase());
    
    const matchesTag = !tagFilter || entity.tags?.includes(tagFilter);
    
    return matchesSearch && matchesTag;
  });

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: config.color }}
          >
            <Icon className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
              {config.label}
            </h1>
            <p className="text-sm text-[var(--color-ink-muted)]">
              {entities.length} {entities.length === 1 ? config.singular.toLowerCase() : config.label.toLowerCase()}
            </p>
          </div>
        </div>
        <Link 
          href={`/worlds/${worldId}/${entityType}s/new`}
          className="btn btn-primary"
        >
          <Plus className="h-4 w-4" />
          Add {config.singular}
        </Link>
      </div>

      {/* Filters */}
      {entities.length > 0 && (
        <div className="bg-white rounded-xl border border-[var(--border)] p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-ink-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${config.label.toLowerCase()}...`}
                className="w-full pl-10 pr-4 py-2 bg-[var(--color-parchment)] border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-transparent text-sm"
              />
            </div>

            {/* Tags */}
            {allTags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setTagFilter(null)}
                  className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
                    !tagFilter
                      ? 'bg-[var(--color-ink)] text-white'
                      : 'bg-[var(--color-parchment-dark)] text-[var(--color-ink-muted)] hover:bg-[var(--color-parchment-darker)]'
                  }`}
                >
                  All
                </button>
                {allTags.slice(0, 5).map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setTagFilter(tag)}
                    className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
                      tagFilter === tag
                        ? 'bg-[var(--color-ink)] text-white'
                        : 'bg-[var(--color-parchment-dark)] text-[var(--color-ink-muted)] hover:bg-[var(--color-parchment-darker)]'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Empty State */}
      {entities.length === 0 && (
        <div className="bg-white rounded-xl border border-[var(--border)] p-12 text-center">
          <div 
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 opacity-50"
            style={{ backgroundColor: config.color }}
          >
            <Icon className="h-8 w-8 text-white" />
          </div>
          <h2 className="font-display text-xl font-semibold text-[var(--color-ink)] mb-2">
            No {config.label} Yet
          </h2>
          <p className="text-[var(--color-ink-muted)] max-w-md mx-auto mb-6">
            {config.emptyMessage}
          </p>
          <Link 
            href={`/worlds/${worldId}/${entityType}s/new`}
            className="btn btn-primary"
          >
            <Plus className="h-4 w-4" />
            Create First {config.singular}
          </Link>
        </div>
      )}

      {/* Entity Grid */}
      {filteredEntities.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEntities.map((entity, index) => (
            <Link
              key={entity.id}
              href={`/worlds/${worldId}/${entityType}s/${entity.id}`}
              className="bg-white rounded-xl border border-[var(--border)] p-5 card-hover animate-fade-in opacity-0"
              style={{ animationDelay: `${index * 0.03}s` }}
            >
              <div className="flex items-start gap-3 mb-3">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: config.color }}
                >
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-semibold text-[var(--color-ink)] truncate">
                    {entity.name}
                  </h3>
                  {entity.tags && entity.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {entity.tags.slice(0, 3).map((tag) => (
                        <span 
                          key={tag}
                          className="text-xs px-2 py-0.5 bg-[var(--color-parchment-dark)] rounded-full text-[var(--color-ink-muted)]"
                        >
                          {tag}
                        </span>
                      ))}
                      {entity.tags.length > 3 && (
                        <span className="text-xs text-[var(--color-ink-muted)]">
                          +{entity.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {entity.description && (
                <p className="text-sm text-[var(--color-ink-muted)] line-clamp-2 mb-3">
                  {entity.description}
                </p>
              )}

              <div className="text-xs text-[var(--color-ink-muted)] pt-3 border-t border-[var(--border)]">
                Updated {formatDistanceToNow(new Date(entity.updated_at), { addSuffix: true })}
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* No Results */}
      {entities.length > 0 && filteredEntities.length === 0 && (
        <div className="bg-white rounded-xl border border-[var(--border)] p-8 text-center">
          <p className="text-[var(--color-ink-muted)]">
            No {config.label.toLowerCase()} match your search.
          </p>
        </div>
      )}
    </div>
  );
}
