import type { Cover, Gift, LinkData, MediaKind } from "./types";

/** Minimum generated-style types for the tables and RPC used by the app. */
export interface Database {
  public: {
    Tables: {
      calendars: {
        Row: {
          id: string;
          editor_token_hash: string;
          editor_token_enc: string | null;
          viewer_token_hash: string;
          viewer_token_enc: string;
          recipient_name: string;
          creator_name: string;
          editor_email: string | null;
          cover: Cover;
          year: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          editor_token_hash: string;
          editor_token_enc?: string;
          viewer_token_hash: string;
          viewer_token_enc: string;
          recipient_name: string;
          creator_name: string;
          editor_email: string;
          cover?: Cover;
          year: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          editor_token_hash?: string;
          editor_token_enc?: string;
          cover?: Cover;
          recipient_name?: string;
          creator_name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      day_contents: {
        Row: {
          calendar_id: string;
          day: number;
          content_text: string | null;
          gift: Gift | null;
          link: LinkData | null;
          updated_at: string;
        };
        Insert: {
          calendar_id: string;
          day: number;
          content_text?: string | null;
          gift?: Gift | null;
          link?: LinkData | null;
          updated_at?: string;
        };
        Update: {
          content_text?: string | null;
          gift?: Gift | null;
          link?: LinkData | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      media: {
        Row: {
          id: string;
          calendar_id: string;
          day: number;
          kind: MediaKind;
          storage_path: string;
          content_type: string;
          size_bytes: number;
          uploaded: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          calendar_id: string;
          day: number;
          kind: MediaKind;
          storage_path: string;
          content_type: string;
          size_bytes: number;
          uploaded?: boolean;
          created_at?: string;
        };
        Update: {
          uploaded?: boolean;
        };
        Relationships: [];
      };
      openings: {
        Row: {
          calendar_id: string;
          day: number;
          opened_at: string;
        };
        Insert: {
          calendar_id: string;
          day: number;
          opened_at?: string;
        };
        Update: {
          opened_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      reserve_media: {
        Args: {
          p_calendar_id: string;
          p_day: number;
          p_kind: MediaKind;
          p_storage_path: string;
          p_content_type: string;
          p_size_bytes: number;
        };
        Returns: string;
      };
    };
    Enums: {
      cover_kind: Cover;
      media_kind: MediaKind;
    };
    CompositeTypes: Record<string, never>;
  };
}
