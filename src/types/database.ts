export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      worlds: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          genre: string | null;
          tone: string | null;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          genre?: string | null;
          tone?: string | null;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          genre?: string | null;
          tone?: string | null;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      entities: {
        Row: {
          id: string;
          world_id: string;
          type: 'character' | 'location' | 'faction' | 'item';
          name: string;
          tags: string[];
          description: string | null;
          attributes: Json;
          secrets: string[];
          plot_hooks: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          world_id: string;
          type: 'character' | 'location' | 'faction' | 'item';
          name: string;
          tags?: string[];
          description?: string | null;
          attributes?: Json;
          secrets?: string[];
          plot_hooks?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          world_id?: string;
          type?: 'character' | 'location' | 'faction' | 'item';
          name?: string;
          tags?: string[];
          description?: string | null;
          attributes?: Json;
          secrets?: string[];
          plot_hooks?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      relationships: {
        Row: {
          id: string;
          world_id: string;
          from_entity_id: string;
          to_entity_id: string;
          label: string;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          world_id: string;
          from_entity_id: string;
          to_entity_id: string;
          label: string;
          description?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          world_id?: string;
          from_entity_id?: string;
          to_entity_id?: string;
          label?: string;
          description?: string | null;
          created_at?: string;
        };
      };
      events: {
        Row: {
          id: string;
          world_id: string;
          date_label: string;
          sort_order: number;
          title: string;
          description: string | null;
          entity_ids: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          world_id: string;
          date_label: string;
          sort_order?: number;
          title: string;
          description?: string | null;
          entity_ids?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          world_id?: string;
          date_label?: string;
          sort_order?: number;
          title?: string;
          description?: string | null;
          entity_ids?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

export type World = Database['public']['Tables']['worlds']['Row'];
export type Entity = Database['public']['Tables']['entities']['Row'];
export type Relationship = Database['public']['Tables']['relationships']['Row'];
export type TimelineEvent = Database['public']['Tables']['events']['Row'];

export type EntityType = 'character' | 'location' | 'faction' | 'item';

export interface EntityWithRelationships extends Entity {
  outgoing_relationships?: (Relationship & { to_entity: Entity })[];
  incoming_relationships?: (Relationship & { from_entity: Entity })[];
}

export interface AIExpandResult {
  enriched_description: string;
  plot_hooks: string[];
  secrets: string[];
}

export interface ConsistencyWarning {
  type: 'error' | 'warning' | 'suggestion';
  message: string;
  entities?: string[];
  events?: string[];
}
