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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          created_at: string
          happened_on: string
          id: string
          kind: string
          minutes: number | null
          note: string
        }
        Insert: {
          created_at?: string
          happened_on?: string
          id?: string
          kind: string
          minutes?: number | null
          note?: string
        }
        Update: {
          created_at?: string
          happened_on?: string
          id?: string
          kind?: string
          minutes?: number | null
          note?: string
        }
        Relationships: []
      }
      ai_reviews: {
        Row: {
          case_id: string
          created_at: string
          id: string
          model: string | null
          result: Json | null
          status: string
        }
        Insert: {
          case_id: string
          created_at?: string
          id?: string
          model?: string | null
          result?: Json | null
          status?: string
        }
        Update: {
          case_id?: string
          created_at?: string
          id?: string
          model?: string | null
          result?: Json | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_reviews_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "case_studies"
            referencedColumns: ["id"]
          },
        ]
      }
      app_owner: {
        Row: {
          singleton: boolean
          user_id: string
        }
        Insert: {
          singleton?: boolean
          user_id: string
        }
        Update: {
          singleton?: boolean
          user_id?: string
        }
        Relationships: []
      }
      applications: {
        Row: {
          applied_on: string | null
          company: string
          id: string
          next_action: string
          next_action_on: string | null
          notes: string
          role: string
          stage: string
          updated_at: string
          url: string | null
        }
        Insert: {
          applied_on?: string | null
          company: string
          id?: string
          next_action?: string
          next_action_on?: string | null
          notes?: string
          role: string
          stage?: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          applied_on?: string | null
          company?: string
          id?: string
          next_action?: string
          next_action_on?: string | null
          notes?: string
          role?: string
          stage?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: []
      }
      case_assets: {
        Row: {
          case_id: string
          created_at: string
          file_name: string
          id: string
          is_public: boolean
          mime_type: string
          size_bytes: number
          storage_path: string
        }
        Insert: {
          case_id: string
          created_at?: string
          file_name: string
          id?: string
          is_public?: boolean
          mime_type: string
          size_bytes: number
          storage_path: string
        }
        Update: {
          case_id?: string
          created_at?: string
          file_name?: string
          id?: string
          is_public?: boolean
          mime_type?: string
          size_bytes?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_assets_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "case_studies"
            referencedColumns: ["id"]
          },
        ]
      }
      case_notes: {
        Row: {
          body: string
          case_id: string
        }
        Insert: {
          body?: string
          case_id: string
        }
        Update: {
          body?: string
          case_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_notes_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: true
            referencedRelation: "case_studies"
            referencedColumns: ["id"]
          },
        ]
      }
      case_studies: {
        Row: {
          created_at: string
          id: string
          kind: string
          published_at: string | null
          sections: Json
          slug: string
          status: string
          summary: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          kind: string
          published_at?: string | null
          sections?: Json
          slug: string
          status?: string
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          published_at?: string | null
          sections?: Json
          slug?: string
          status?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      interview_questions: {
        Row: {
          answer: string
          application_id: string | null
          category: string
          confidence: number
          id: string
          last_practised_on: string | null
          question: string
        }
        Insert: {
          answer?: string
          application_id?: string | null
          category: string
          confidence?: number
          id?: string
          last_practised_on?: string | null
          question: string
        }
        Update: {
          answer?: string
          application_id?: string | null
          category?: string
          confidence?: number
          id?: string
          last_practised_on?: string | null
          question?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_questions_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      milestones: {
        Row: {
          done_at: string | null
          due_on: string | null
          id: string
          position: number
          skill_id: string | null
          title: string
        }
        Insert: {
          done_at?: string | null
          due_on?: string | null
          id?: string
          position?: number
          skill_id?: string | null
          title: string
        }
        Update: {
          done_at?: string | null
          due_on?: string | null
          id?: string
          position?: number
          skill_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "milestones_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "skills"
            referencedColumns: ["id"]
          },
        ]
      }
      profile: {
        Row: {
          bio: string
          display_name: string
          headline: string
          links: Json
          singleton: boolean
        }
        Insert: {
          bio?: string
          display_name?: string
          headline?: string
          links?: Json
          singleton?: boolean
        }
        Update: {
          bio?: string
          display_name?: string
          headline?: string
          links?: Json
          singleton?: boolean
        }
        Relationships: []
      }
      skill_evidence: {
        Row: {
          case_id: string
          note: string
          skill_id: string
        }
        Insert: {
          case_id: string
          note?: string
          skill_id: string
        }
        Update: {
          case_id?: string
          note?: string
          skill_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skill_evidence_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "case_studies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skill_evidence_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "skills"
            referencedColumns: ["id"]
          },
        ]
      }
      skills: {
        Row: {
          area: string
          id: string
          level: number
          name: string
          target_level: number
          updated_at: string
        }
        Insert: {
          area: string
          id?: string
          level?: number
          name: string
          target_level?: number
          updated_at?: string
        }
        Update: {
          area?: string
          id?: string
          level?: number
          name?: string
          target_level?: number
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      finish_ai_review: {
        Args: {
          p_id: string
          p_model: string
          p_result: Json
          p_status: string
        }
        Returns: undefined
      }
      is_owner: { Args: never; Returns: boolean }
      reserve_ai_review: { Args: { p_case: string }; Returns: string }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
