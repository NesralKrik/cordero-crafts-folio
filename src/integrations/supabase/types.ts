export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      _edge_config: {
        Row: {
          key: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          value: string
        }
        Update: {
          key?: string
          value?: string
        }
        Relationships: []
      }
      feedback: {
        Row: {
          created_at: string
          email: string | null
          id: number
          message: string | null
          name: string | null
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: number
          message?: string | null
          name?: string | null
          subject?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: number
          message?: string | null
          name?: string | null
          subject?: string | null
        }
        Relationships: []
      }
      photo: {
        Row: {
          created_at: string | null
          id: string
          photo: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          photo: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          photo?: string
          user_id?: string | null
        }
        Relationships: []
      }
      project_images: {
        Row: {
          created_at: string
          id: string
          image_order: number | null
          images: string
          project_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_order?: number | null
          images: string
          project_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_order?: number | null
          images?: string
          project_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_images_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          project_order: number | null
          tags: string[]
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          project_order?: number | null
          tags?: string[]
          title: string
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          project_order?: number | null
          tags?: string[]
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      review_invites: {
        Row: {
          client_email: string
          client_name: string
          created_at: string
          id: string
          invite_token: string
          project_id: string | null
          project_title_snapshot: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_email: string
          client_name: string
          created_at?: string
          id?: string
          invite_token?: string
          project_id?: string | null
          project_title_snapshot: string
          status?: string
          updated_at?: string
        }
        Update: {
          client_email?: string
          client_name?: string
          created_at?: string
          id?: string
          invite_token?: string
          project_id?: string | null
          project_title_snapshot?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_invites_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          approval_status: Database["public"]["Enums"]["review_approval_status"]
          client_email: string
          client_name: string
          comment: string
          created_at: string
          edit_expires_at: string
          edit_token: string
          id: string
          image_urls: string[]
          invite_id: string | null
          project_id: string | null
          project_link: string | null
          project_title_snapshot: string
          rating: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approval_status?: Database["public"]["Enums"]["review_approval_status"]
          client_email: string
          client_name: string
          comment: string
          created_at?: string
          edit_expires_at?: string
          edit_token?: string
          id?: string
          image_urls?: string[]
          invite_id?: string | null
          project_id?: string | null
          project_link?: string | null
          project_title_snapshot: string
          rating: number
          updated_at?: string
        }
        Update: {
          approval_status?: Database["public"]["Enums"]["review_approval_status"]
          client_email?: string
          client_name?: string
          comment?: string
          created_at?: string
          edit_expires_at?: string
          edit_token?: string
          id?: string
          image_urls?: string[]
          invite_id?: string | null
          project_id?: string | null
          project_link?: string | null
          project_title_snapshot?: string
          rating?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: false
            referencedRelation: "review_invites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      service: {
        Row: {
          approval_status: Database["public"]["Enums"]["service_approval_status"]
          completed_at: string | null
          created_at: string
          email: string | null
          id: number
          image: string | null
          name: string | null
          project: string | null
          review_invite_sent: boolean
          status: Database["public"]["Enums"]["service_progress_status"]
        }
        ComputedFields: never
        Insert: {
          approval_status?: Database["public"]["Enums"]["service_approval_status"]
          completed_at?: string | null
          created_at?: string
          email?: string | null
          id?: number
          image?: string | null
          name?: string | null
          project?: string | null
          review_invite_sent?: boolean
          status?: Database["public"]["Enums"]["service_progress_status"]
        }
        Update: {
          approval_status?: Database["public"]["Enums"]["service_approval_status"]
          completed_at?: string | null
          created_at?: string
          email?: string | null
          id?: number
          image?: string | null
          name?: string | null
          project?: string | null
          review_invite_sent?: boolean
          status?: Database["public"]["Enums"]["service_progress_status"]
        }
        Relationships: []
      }
      site_content: {
        Row: {
          content_key: string
          content_value: string
          created_at: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content_key: string
          content_value?: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Update: {
          content_key?: string
          content_value?: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_current_profile_photo: {
        Args: { _photo_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      review_approval_status: "pending" | "approved" | "rejected"
      service_approval_status: "pending" | "approved" | "rejected"
      service_progress_status:
        | "pending"
        | "in_progress"
        | "completed"
        | "cancelled"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
      review_approval_status: ["pending", "approved", "rejected"],
      service_approval_status: ["pending", "approved", "rejected"],
      service_progress_status: [
        "pending",
        "in_progress",
        "completed",
        "cancelled",
      ],
    },
  },
} as const
