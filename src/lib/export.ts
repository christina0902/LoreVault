import type { World, Entity, TimelineEvent, Relationship } from '@/types/database';

interface ExportData {
  world: World;
  entities: Entity[];
  relationships: Relationship[];
  events: TimelineEvent[];
}

export function generateMarkdownExport(data: ExportData): string {
  const { world, entities, relationships, events } = data;
  
  const lines: string[] = [];
  
  // Title and metadata
  lines.push(`# ${world.name}`);
  lines.push('');
  lines.push('---');
  lines.push('');
  
  if (world.genre) lines.push(`**Genre:** ${world.genre}`);
  if (world.tone) lines.push(`**Tone:** ${world.tone}`);
  lines.push(`**Created:** ${new Date(world.created_at).toLocaleDateString()}`);
  lines.push(`**Last Updated:** ${new Date(world.updated_at).toLocaleDateString()}`);
  lines.push('');
  
  if (world.description) {
    lines.push('## Overview');
    lines.push('');
    lines.push(world.description);
    lines.push('');
  }
  
  lines.push('---');
  lines.push('');
  
  // Table of Contents
  lines.push('## Table of Contents');
  lines.push('');
  const entityTypes = ['character', 'location', 'faction', 'item'] as const;
  entityTypes.forEach(type => {
    const count = entities.filter(e => e.type === type).length;
    if (count > 0) {
      lines.push(`- [${capitalize(type)}s](#${type}s) (${count})`);
    }
  });
  if (events.length > 0) {
    lines.push(`- [Timeline](#timeline) (${events.length} events)`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  
  // Entities by type
  entityTypes.forEach(type => {
    const typeEntities = entities.filter(e => e.type === type);
    if (typeEntities.length === 0) return;
    
    lines.push(`## ${capitalize(type)}s`);
    lines.push('');
    
    typeEntities.forEach(entity => {
      lines.push(`### ${entity.name}`);
      lines.push('');
      
      if (entity.tags && entity.tags.length > 0) {
        lines.push(`**Tags:** ${entity.tags.join(', ')}`);
        lines.push('');
      }
      
      if (entity.description) {
        lines.push(entity.description);
        lines.push('');
      }
      
      // Attributes
      if (entity.attributes && typeof entity.attributes === 'object' && Object.keys(entity.attributes).length > 0) {
        lines.push('#### Attributes');
        lines.push('');
        Object.entries(entity.attributes as Record<string, unknown>).forEach(([key, value]) => {
          lines.push(`- **${capitalize(key)}:** ${value}`);
        });
        lines.push('');
      }
      
      // Secrets
      if (entity.secrets && entity.secrets.length > 0) {
        lines.push('#### Secrets');
        lines.push('');
        entity.secrets.forEach(secret => {
          lines.push(`- ${secret}`);
        });
        lines.push('');
      }
      
      // Plot Hooks
      if (entity.plot_hooks && entity.plot_hooks.length > 0) {
        lines.push('#### Plot Hooks');
        lines.push('');
        entity.plot_hooks.forEach(hook => {
          lines.push(`- ${hook}`);
        });
        lines.push('');
      }
      
      // Relationships
      const outgoing = relationships.filter(r => r.from_entity_id === entity.id);
      const incoming = relationships.filter(r => r.to_entity_id === entity.id);
      
      if (outgoing.length > 0 || incoming.length > 0) {
        lines.push('#### Relationships');
        lines.push('');
        
        outgoing.forEach(rel => {
          const target = entities.find(e => e.id === rel.to_entity_id);
          if (target) {
            lines.push(`- **${rel.label}** → ${target.name}`);
            if (rel.description) {
              lines.push(`  - ${rel.description}`);
            }
          }
        });
        
        incoming.forEach(rel => {
          const source = entities.find(e => e.id === rel.from_entity_id);
          if (source) {
            lines.push(`- ${source.name} **${rel.label}** → *this*`);
            if (rel.description) {
              lines.push(`  - ${rel.description}`);
            }
          }
        });
        lines.push('');
      }
      
      lines.push('---');
      lines.push('');
    });
  });
  
  // Timeline
  if (events.length > 0) {
    lines.push('## Timeline');
    lines.push('');
    
    const sortedEvents = [...events].sort((a, b) => a.sort_order - b.sort_order);
    
    sortedEvents.forEach(event => {
      lines.push(`### ${event.date_label}: ${event.title}`);
      lines.push('');
      
      if (event.description) {
        lines.push(event.description);
        lines.push('');
      }
      
      if (event.entity_ids && event.entity_ids.length > 0) {
        const linkedEntities = event.entity_ids
          .map(id => entities.find(e => e.id === id))
          .filter(Boolean)
          .map(e => e!.name);
        
        if (linkedEntities.length > 0) {
          lines.push(`**Involved:** ${linkedEntities.join(', ')}`);
          lines.push('');
        }
      }
      
      lines.push('---');
      lines.push('');
    });
  }
  
  // Footer
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push(`*Exported from LoreVault on ${new Date().toLocaleDateString()}*`);
  
  return lines.join('\n');
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
