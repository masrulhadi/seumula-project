/**
 * Tipe tabel Supabase untuk Seumula.
 *
 * Sumber: `supabase/schema.sql`. Kalau skema berubah, buat ulang berkas ini
 * dengan Supabase CLI:
 *
 *   npx supabase gen types typescript --project-id <PROJECT_ID> > src/types/database.ts
 *
 * Sampai CLI terpasang, berkas ini ditulis manual dan harus dijaga tetap sama
 * dengan `schema.sql`.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          avatar_url: string | null;
          created_at: string;
          bio: string | null;
          display_name: string | null;
          is_private: boolean;
          role: string;
        };
        Insert: {
          id: string;
          username: string;
          avatar_url?: string | null;
          created_at?: string;
          bio?: string | null;
          display_name?: string | null;
          is_private?: boolean;
          role?: string;
        };
        Update: {
          id?: string;
          username?: string;
          avatar_url?: string | null;
          created_at?: string;
          bio?: string | null;
          display_name?: string | null;
          is_private?: boolean;
          role?: string;
        };
        Relationships: [];
      };
      plant_catalog: {
        Row: {
          id: string;
          common_name: string;
          scientific_name: string | null;
          light_requirement: string | null;
          water_frequency_days: number;
          fertilizer_frequency_days: number;
          humidity_level: string | null;
          pet_safe: boolean;
          care_guide: string | null;
          image_url: string | null;
          family: string | null;
          origin: string | null;
          description: string | null;
          soil_mix: string | null;
          propagation: string | null;
          common_issues: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          common_name: string;
          scientific_name?: string | null;
          light_requirement?: string | null;
          water_frequency_days?: number;
          fertilizer_frequency_days?: number;
          humidity_level?: string | null;
          pet_safe?: boolean;
          care_guide?: string | null;
          image_url?: string | null;
          family?: string | null;
          origin?: string | null;
          description?: string | null;
          soil_mix?: string | null;
          propagation?: string | null;
          common_issues?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          common_name?: string;
          scientific_name?: string | null;
          light_requirement?: string | null;
          water_frequency_days?: number;
          fertilizer_frequency_days?: number;
          humidity_level?: string | null;
          pet_safe?: boolean;
          care_guide?: string | null;
          image_url?: string | null;
          family?: string | null;
          origin?: string | null;
          description?: string | null;
          soil_mix?: string | null;
          propagation?: string | null;
          common_issues?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      user_plants: {
        Row: {
          id: string;
          user_id: string;
          catalog_id: string | null;
          nickname: string;
          species_name: string | null;
          location_type: string | null;
          photo_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          catalog_id?: string | null;
          nickname: string;
          species_name?: string | null;
          location_type?: string | null;
          photo_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          catalog_id?: string | null;
          nickname?: string;
          species_name?: string | null;
          location_type?: string | null;
          photo_url?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_plants_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_plants_catalog_id_fkey";
            columns: ["catalog_id"];
            isOneToOne: false;
            referencedRelation: "plant_catalog";
            referencedColumns: ["id"];
          },
        ];
      };
      care_schedules: {
        Row: {
          id: string;
          user_plant_id: string;
          task_type: string;
          interval_days: number;
          next_due_date: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_plant_id: string;
          task_type: string;
          interval_days: number;
          next_due_date: string;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_plant_id?: string;
          task_type?: string;
          interval_days?: number;
          next_due_date?: string;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "care_schedules_user_plant_id_fkey";
            columns: ["user_plant_id"];
            isOneToOne: false;
            referencedRelation: "user_plants";
            referencedColumns: ["id"];
          },
        ];
      };
      care_logs: {
        Row: {
          id: string;
          user_plant_id: string;
          action_type: string;
          notes: string | null;
          photo_url: string | null;
          logged_at: string;
        };
        Insert: {
          id?: string;
          user_plant_id: string;
          action_type: string;
          notes?: string | null;
          photo_url?: string | null;
          logged_at?: string;
        };
        Update: {
          id?: string;
          user_plant_id?: string;
          action_type?: string;
          notes?: string | null;
          photo_url?: string | null;
          logged_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "care_logs_user_plant_id_fkey";
            columns: ["user_plant_id"];
            isOneToOne: false;
            referencedRelation: "user_plants";
            referencedColumns: ["id"];
          },
        ];
      };
      community_posts: {
        Row: {
          id: string;
          user_id: string;
          label: string;
          content: string;
          image_url: string | null;
          user_plant_id: string | null;
          best_comment_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          label: string;
          content: string;
          image_url?: string | null;
          user_plant_id?: string | null;
          best_comment_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          label?: string;
          content?: string;
          image_url?: string | null;
          user_plant_id?: string | null;
          best_comment_id?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "community_posts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "community_posts_user_plant_id_fkey";
            columns: ["user_plant_id"];
            isOneToOne: false;
            referencedRelation: "user_plants";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "community_posts_best_comment_fk";
            columns: ["best_comment_id"];
            isOneToOne: false;
            referencedRelation: "post_comments";
            referencedColumns: ["id"];
          },
        ];
      };
      post_comments: {
        Row: {
          id: string;
          post_id: string;
          user_id: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          user_id: string;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          post_id?: string;
          user_id?: string;
          content?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "post_comments_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "community_posts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "post_comments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      post_likes: {
        Row: {
          post_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          post_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          post_id?: string;
          user_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "community_posts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "post_likes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      post_categories: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          description?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          description?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      post_images: {
        Row: {
          id: string;
          post_id: string;
          url: string;
          position: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          url: string;
          position?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          post_id?: string;
          url?: string;
          position?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "post_images_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "community_posts";
            referencedColumns: ["id"];
          },
        ];
      };
      tags: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      post_tags: {
        Row: {
          post_id: string;
          tag_id: string;
        };
        Insert: {
          post_id: string;
          tag_id: string;
        };
        Update: {
          post_id?: string;
          tag_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "post_tags_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "community_posts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "post_tags_tag_id_fkey";
            columns: ["tag_id"];
            isOneToOne: false;
            referencedRelation: "tags";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          actor_id: string | null;
          type: string;
          reference_type: string | null;
          reference_id: string | null;
          title: string | null;
          body: string | null;
          is_read: boolean;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          actor_id?: string | null;
          type: string;
          reference_type?: string | null;
          reference_id?: string | null;
          title?: string | null;
          body?: string | null;
          is_read?: boolean;
          read_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          actor_id?: string | null;
          type?: string;
          reference_type?: string | null;
          reference_id?: string | null;
          title?: string | null;
          body?: string | null;
          is_read?: boolean;
          read_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      reports: {
        Row: {
          id: string;
          reporter_id: string;
          target_type: string;
          target_id: string;
          reason: string;
          details: string | null;
          status: string;
          reviewed_by: string | null;
          reviewed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          reporter_id: string;
          target_type: string;
          target_id: string;
          reason: string;
          details?: string | null;
          status?: string;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          reporter_id?: string;
          target_type?: string;
          target_id?: string;
          reason?: string;
          details?: string | null;
          status?: string;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reports_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_plant_with_schedules: {
        Args: {
          p_nickname: string;
          p_species_name?: string | null;
          p_location_type?: string | null;
          p_photo_url?: string | null;
          p_catalog_id?: string | null;
        };
        Returns: Database["public"]["Tables"]["user_plants"]["Row"][];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

/** Baris tabel, dipakai untuk data yang dibaca dari Supabase. */
export type TableRow<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

/** Data untuk insert. Kolom dengan default boleh dihilangkan. */
export type TableInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];

/** Data untuk update. Semua kolom opsional. */
export type TableUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];

export type Profile = TableRow<"profiles">;
export type PlantCatalog = TableRow<"plant_catalog">;
export type UserPlant = TableRow<"user_plants">;
export type CareSchedule = TableRow<"care_schedules">;
export type CareLog = TableRow<"care_logs">;
export type CommunityPost = TableRow<"community_posts">;
export type PostComment = TableRow<"post_comments">;
export type PostLike = TableRow<"post_likes">;
export type PostCategory = TableRow<"post_categories">;
export type PostImage = TableRow<"post_images">;
export type Tag = TableRow<"tags">;
export type PostTag = TableRow<"post_tags">;
export type Notification = TableRow<"notifications">;
export type Report = TableRow<"reports">;
