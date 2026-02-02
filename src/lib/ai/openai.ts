import OpenAI from 'openai';
import type { Entity, World, TimelineEvent, AIExpandResult, ConsistencyWarning } from '@/types/database';

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

// Deterministic fallback for when no API key is available
function generateDeterministicExpansion(entity: Entity, world: World): AIExpandResult {
  const entityType = entity.type;
  const tone = world.tone || 'mysterious';
  const genre = world.genre || 'fantasy';
  
  const descriptions: Record<string, string> = {
    character: `${entity.name} is a compelling figure in this ${genre} world. With a presence that commands attention, they move through ${tone} circumstances with determination. Their past holds untold depths, and their future promises intrigue.`,
    location: `${entity.name} stands as a testament to the ${genre} nature of this realm. The atmosphere here is distinctly ${tone}, with every corner holding whispers of stories yet to be discovered.`,
    faction: `${entity.name} operates as a significant force within this ${genre} setting. Their ${tone} methods and mysterious agenda make them a faction to be reckoned with.`,
    item: `${entity.name} is an artifact of considerable significance in this ${genre} world. It carries a ${tone} aura that hints at its storied past.`,
  };

  const hooks: Record<string, string[]> = {
    character: [
      `${entity.name} seeks an unlikely ally for a dangerous mission`,
      `A secret from ${entity.name}'s past threatens to surface`,
      `${entity.name} possesses knowledge that others would kill for`,
    ],
    location: [
      `Strange occurrences at ${entity.name} draw curious investigators`,
      `An ancient artifact is rumored to be hidden within ${entity.name}`,
      `${entity.name} holds the key to an age-old mystery`,
    ],
    faction: [
      `${entity.name} is recruiting for a covert operation`,
      `Internal strife threatens to tear ${entity.name} apart`,
      `${entity.name} has discovered something that changes everything`,
    ],
    item: [
      `${entity.name} has been stolen and must be recovered`,
      `The true power of ${entity.name} has yet to be unlocked`,
      `Multiple parties are converging to claim ${entity.name}`,
    ],
  };

  const secrets: Record<string, string[]> = {
    character: [
      `${entity.name} is not who they claim to be`,
      `${entity.name} carries a burden that weighs heavily on their conscience`,
      `${entity.name} has made a pact with a powerful entity`,
    ],
    location: [
      `${entity.name} was built upon ancient ruins`,
      `A hidden passage in ${entity.name} leads somewhere unexpected`,
      `${entity.name} is alive in ways no one suspects`,
    ],
    faction: [
      `${entity.name}'s true leader operates from the shadows`,
      `${entity.name} has agents in places no one would suspect`,
      `${entity.name}'s founding was based on a lie`,
    ],
    item: [
      `${entity.name} contains a trapped spirit`,
      `${entity.name} was created through forbidden means`,
      `${entity.name}'s true purpose differs from what legends claim`,
    ],
  };

  return {
    enriched_description: entity.description 
      ? `${entity.description}\n\n${descriptions[entityType]}`
      : descriptions[entityType],
    plot_hooks: hooks[entityType] || hooks.character,
    secrets: secrets[entityType] || secrets.character,
  };
}

export async function expandEntity(
  entity: Entity,
  world: World,
  existingEntities: Entity[]
): Promise<AIExpandResult> {
  // Use deterministic fallback if no API key
  if (!openai) {
    return generateDeterministicExpansion(entity, world);
  }

  try {
    const entityContext = existingEntities
      .filter(e => e.id !== entity.id)
      .slice(0, 10)
      .map(e => `- ${e.name} (${e.type}): ${e.description?.slice(0, 100) || 'No description'}`)
      .join('\n');

    const prompt = `You are a creative writing assistant helping with worldbuilding.

WORLD CONTEXT:
- Name: ${world.name}
- Genre: ${world.genre || 'Not specified'}
- Tone: ${world.tone || 'Not specified'}
- Description: ${world.description || 'Not specified'}

OTHER ENTITIES IN THIS WORLD:
${entityContext || 'None yet'}

ENTITY TO EXPAND:
- Type: ${entity.type}
- Name: ${entity.name}
- Tags: ${entity.tags?.join(', ') || 'None'}
- Current Description: ${entity.description || 'None'}
- Attributes: ${JSON.stringify(entity.attributes) || '{}'}

Please provide:
1. An enriched, evocative description (2-3 paragraphs) that fits the world's tone and genre
2. Three compelling plot hooks involving this entity
3. Three intriguing secrets about this entity

Respond in JSON format:
{
  "enriched_description": "string",
  "plot_hooks": ["string", "string", "string"],
  "secrets": ["string", "string", "string"]
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.8,
      max_tokens: 1500,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return generateDeterministicExpansion(entity, world);
    }

    return JSON.parse(content) as AIExpandResult;
  } catch (error) {
    console.error('AI expansion failed:', error);
    return generateDeterministicExpansion(entity, world);
  }
}

function generateDeterministicConsistencyCheck(
  entities: Entity[],
  events: TimelineEvent[]
): ConsistencyWarning[] {
  const warnings: ConsistencyWarning[] = [];

  // Check for entities without descriptions
  entities.forEach(entity => {
    if (!entity.description || entity.description.trim().length < 20) {
      warnings.push({
        type: 'suggestion',
        message: `"${entity.name}" has a minimal description. Consider using AI Expand to enrich it.`,
        entities: [entity.id],
      });
    }
  });

  // Check for orphaned entities (no relationships or event mentions)
  entities.forEach(entity => {
    const mentionedInEvents = events.some(e => e.entity_ids?.includes(entity.id));
    if (!mentionedInEvents && events.length > 0) {
      warnings.push({
        type: 'suggestion',
        message: `"${entity.name}" is not linked to any timeline events. Consider connecting them to the world's history.`,
        entities: [entity.id],
      });
    }
  });

  // Check for events without linked entities
  events.forEach(event => {
    if (!event.entity_ids || event.entity_ids.length === 0) {
      warnings.push({
        type: 'warning',
        message: `Event "${event.title}" has no linked entities. Consider adding participants or locations.`,
        events: [event.id],
      });
    }
  });

  // Check for duplicate names
  const nameCount = new Map<string, Entity[]>();
  entities.forEach(entity => {
    const lower = entity.name.toLowerCase();
    if (!nameCount.has(lower)) {
      nameCount.set(lower, []);
    }
    nameCount.get(lower)!.push(entity);
  });
  nameCount.forEach((dupes, name) => {
    if (dupes.length > 1) {
      warnings.push({
        type: 'warning',
        message: `Multiple entities share the name "${name}". This might cause confusion.`,
        entities: dupes.map(e => e.id),
      });
    }
  });

  if (warnings.length === 0) {
    warnings.push({
      type: 'suggestion',
      message: 'Your world looks consistent! Consider adding more details to deepen the lore.',
    });
  }

  return warnings;
}

export async function checkConsistency(
  world: World,
  entities: Entity[],
  events: TimelineEvent[]
): Promise<ConsistencyWarning[]> {
  // Use deterministic fallback if no API key
  if (!openai) {
    return generateDeterministicConsistencyCheck(entities, events);
  }

  try {
    const entitiesContext = entities
      .map(e => `[${e.type}] ${e.name}: ${e.description?.slice(0, 200) || 'No description'}`)
      .join('\n');

    const eventsContext = events
      .map(e => `[${e.date_label}] ${e.title}: ${e.description?.slice(0, 150) || 'No description'}`)
      .join('\n');

    const prompt = `You are a worldbuilding consistency checker. Analyze this world for logical inconsistencies, plot holes, and opportunities for improvement.

WORLD:
- Name: ${world.name}
- Genre: ${world.genre || 'Not specified'}
- Tone: ${world.tone || 'Not specified'}
- Description: ${world.description || 'Not specified'}

ENTITIES:
${entitiesContext || 'None'}

TIMELINE EVENTS:
${eventsContext || 'None'}

Analyze for:
1. Logical inconsistencies (character ages vs events, impossible geography, etc.)
2. Missing connections (isolated entities that should be connected)
3. Timeline issues (events out of logical order, age mismatches)
4. Suggestions for enrichment

Respond in JSON format:
{
  "warnings": [
    {
      "type": "error" | "warning" | "suggestion",
      "message": "string describing the issue or suggestion"
    }
  ]
}

Be helpful and constructive. If everything looks good, provide encouraging suggestions for expansion.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.3,
      max_tokens: 1000,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return generateDeterministicConsistencyCheck(entities, events);
    }

    const result = JSON.parse(content);
    return result.warnings as ConsistencyWarning[];
  } catch (error) {
    console.error('Consistency check failed:', error);
    return generateDeterministicConsistencyCheck(entities, events);
  }
}
