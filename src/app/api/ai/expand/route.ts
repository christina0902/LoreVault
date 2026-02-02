import { NextRequest, NextResponse } from 'next/server';
import { expandEntity } from '@/lib/ai/openai';
import type { Entity, World } from '@/types/database';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { entity, world, existingEntities } = body as {
      entity: Entity;
      world: World;
      existingEntities: Entity[];
    };

    if (!entity || !world) {
      return NextResponse.json(
        { error: 'Entity and world are required' },
        { status: 400 }
      );
    }

    const result = await expandEntity(entity, world, existingEntities || []);
    return NextResponse.json(result);
  } catch (error) {
    console.error('AI expand error:', error);
    return NextResponse.json(
      { error: 'Failed to expand entity' },
      { status: 500 }
    );
  }
}
