-- LoreVault Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Worlds table
CREATE TABLE worlds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  genre TEXT,
  tone TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Entities table (characters, locations, factions, items)
CREATE TABLE entities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  world_id UUID NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('character', 'location', 'faction', 'item')),
  name TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  description TEXT,
  attributes JSONB DEFAULT '{}',
  secrets TEXT[] DEFAULT '{}',
  plot_hooks TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Relationships table (links between entities)
CREATE TABLE relationships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  world_id UUID NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
  from_entity_id UUID NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  to_entity_id UUID NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(from_entity_id, to_entity_id, label)
);

-- Timeline events table
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  world_id UUID NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
  date_label TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  title TEXT NOT NULL,
  description TEXT,
  entity_ids UUID[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_worlds_user_id ON worlds(user_id);
CREATE INDEX idx_entities_world_id ON entities(world_id);
CREATE INDEX idx_entities_type ON entities(type);
CREATE INDEX idx_relationships_world_id ON relationships(world_id);
CREATE INDEX idx_relationships_from_entity ON relationships(from_entity_id);
CREATE INDEX idx_relationships_to_entity ON relationships(to_entity_id);
CREATE INDEX idx_events_world_id ON events(world_id);
CREATE INDEX idx_events_sort_order ON events(sort_order);

-- Row Level Security Policies
ALTER TABLE worlds ENABLE ROW LEVEL SECURITY;
ALTER TABLE entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Worlds policies
CREATE POLICY "Users can view their own worlds"
  ON worlds FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own worlds"
  ON worlds FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own worlds"
  ON worlds FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own worlds"
  ON worlds FOR DELETE
  USING (auth.uid() = user_id);

-- Entities policies (via world ownership)
CREATE POLICY "Users can view entities in their worlds"
  ON entities FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM worlds WHERE worlds.id = entities.world_id AND worlds.user_id = auth.uid()
  ));

CREATE POLICY "Users can create entities in their worlds"
  ON entities FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM worlds WHERE worlds.id = entities.world_id AND worlds.user_id = auth.uid()
  ));

CREATE POLICY "Users can update entities in their worlds"
  ON entities FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM worlds WHERE worlds.id = entities.world_id AND worlds.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete entities in their worlds"
  ON entities FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM worlds WHERE worlds.id = entities.world_id AND worlds.user_id = auth.uid()
  ));

-- Relationships policies (via world ownership)
CREATE POLICY "Users can view relationships in their worlds"
  ON relationships FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM worlds WHERE worlds.id = relationships.world_id AND worlds.user_id = auth.uid()
  ));

CREATE POLICY "Users can create relationships in their worlds"
  ON relationships FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM worlds WHERE worlds.id = relationships.world_id AND worlds.user_id = auth.uid()
  ));

CREATE POLICY "Users can update relationships in their worlds"
  ON relationships FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM worlds WHERE worlds.id = relationships.world_id AND worlds.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete relationships in their worlds"
  ON relationships FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM worlds WHERE worlds.id = relationships.world_id AND worlds.user_id = auth.uid()
  ));

-- Events policies (via world ownership)
CREATE POLICY "Users can view events in their worlds"
  ON events FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM worlds WHERE worlds.id = events.world_id AND worlds.user_id = auth.uid()
  ));

CREATE POLICY "Users can create events in their worlds"
  ON events FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM worlds WHERE worlds.id = events.world_id AND worlds.user_id = auth.uid()
  ));

CREATE POLICY "Users can update events in their worlds"
  ON events FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM worlds WHERE worlds.id = events.world_id AND worlds.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete events in their worlds"
  ON events FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM worlds WHERE worlds.id = events.world_id AND worlds.user_id = auth.uid()
  ));

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_worlds_updated_at
  BEFORE UPDATE ON worlds
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_entities_updated_at
  BEFORE UPDATE ON entities
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
