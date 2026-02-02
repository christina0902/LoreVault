import { NextRequest, NextResponse } from 'next/server';
import { checkConsistency } from '@/lib/ai/openai';
import type { Entity, World, TimelineEvent } from '@/types/database';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { world, entities, events } = body as {
      world: World;
      entities: Entity[];
      events: TimelineEvent[];
    };

    if (!world) {
      return NextResponse.json(
        { error: 'World is required' },
        { status: 400 }
      );
    }

    const result = await checkConsistency(world, entities || [], events || []);
    return NextResponse.json({ warnings: result });
  } catch (error) {
    console.error('Consistency check error:', error);
    return NextResponse.json(
      { error: 'Failed to check consistency' },
      { status: 500 }
    );
  }
}
