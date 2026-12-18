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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      academic_assessments: {
        Row: {
          created_at: string
          created_by: string | null
          date: string
          grade: string | null
          id: string
          obtained_marks: number
          student_id: string
          subject: string
          teacher_remarks: string | null
          test_name: string
          total_marks: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          date?: string
          grade?: string | null
          id?: string
          obtained_marks?: number
          student_id: string
          subject: string
          teacher_remarks?: string | null
          test_name: string
          total_marks?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          date?: string
          grade?: string | null
          id?: string
          obtained_marks?: number
          student_id?: string
          subject?: string
          teacher_remarks?: string | null
          test_name?: string
          total_marks?: number
        }
        Relationships: [
          {
            foreignKeyName: "academic_assessments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          content: string
          created_at: string
          created_by: string | null
          id: string
          target_audience: string
          title: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          created_by?: string | null
          id?: string
          target_audience?: string
          title: string
        }
        Update: {
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          target_audience?: string
          title?: string
        }
        Relationships: []
      }
      assets: {
        Row: {
          category: string
          condition: string
          created_at: string
          created_by: string | null
          id: string
          location: string | null
          name: string
          notes: string | null
          purchase_cost: number | null
          purchase_date: string | null
          quantity: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          condition?: string
          created_at?: string
          created_by?: string | null
          id?: string
          location?: string | null
          name: string
          notes?: string | null
          purchase_cost?: number | null
          purchase_date?: string | null
          quantity?: number
          updated_at?: string
        }
        Update: {
          category?: string
          condition?: string
          created_at?: string
          created_by?: string | null
          id?: string
          location?: string | null
          name?: string
          notes?: string | null
          purchase_cost?: number | null
          purchase_date?: string | null
          quantity?: number
          updated_at?: string
        }
        Relationships: []
      }
      attendance: {
        Row: {
          class_level: string | null
          created_at: string
          date: string
          id: string
          marked_by: string | null
          program: string
          remarks: string | null
          status: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          class_level?: string | null
          created_at?: string
          date?: string
          id?: string
          marked_by?: string | null
          program?: string
          remarks?: string | null
          status?: string
          student_id: string
        }
        Update: {
          class_level?: string | null
          created_at?: string
          date?: string
          id?: string
          marked_by?: string | null
          program?: string
          remarks?: string | null
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          created_at: string
          id: string
          new_data: Json | null
          old_data: Json | null
          record_id: string | null
          table_name: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      book_reading_logs: {
        Row: {
          book_id: string
          created_at: string
          finish_date: string | null
          id: string
          pages_read: number | null
          rating: number | null
          start_date: string | null
          student_id: string
          summary: string | null
          teacher_feedback: string | null
        }
        ComputedFields: never
        Insert: {
          book_id: string
          created_at?: string
          finish_date?: string | null
          id?: string
          pages_read?: number | null
          rating?: number | null
          start_date?: string | null
          student_id: string
          summary?: string | null
          teacher_feedback?: string | null
        }
        Update: {
          book_id?: string
          created_at?: string
          finish_date?: string | null
          id?: string
          pages_read?: number | null
          rating?: number | null
          start_date?: string | null
          student_id?: string
          summary?: string | null
          teacher_feedback?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "book_reading_logs_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "book_reading_logs_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      books_catalog: {
        Row: {
          author: string | null
          category: string | null
          created_at: string
          id: string
          level: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          category?: string | null
          created_at?: string
          id?: string
          level?: string | null
          title: string
        }
        Update: {
          author?: string | null
          category?: string | null
          created_at?: string
          id?: string
          level?: string | null
          title?: string
        }
        Relationships: []
      }
      center_activities: {
        Row: {
          activity_type: string
          attendees_count: number
          created_at: string
          created_by: string | null
          date: string
          duration_minutes: number | null
          id: string
          instructor: string
          notes: string | null
          topic: string
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          attendees_count?: number
          created_at?: string
          created_by?: string | null
          date?: string
          duration_minutes?: number | null
          id?: string
          instructor?: string
          notes?: string | null
          topic?: string
        }
        Update: {
          activity_type?: string
          attendees_count?: number
          created_at?: string
          created_by?: string | null
          date?: string
          duration_minutes?: number | null
          id?: string
          instructor?: string
          notes?: string | null
          topic?: string
        }
        Relationships: []
      }
      class_teachers: {
        Row: {
          class_id: string
          id: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          id?: string
          teacher_id: string
        }
        Update: {
          class_id?: string
          id?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_teachers_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_teachers_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          created_at: string
          id: string
          name: string
          program_type: string
          schedule: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          program_type?: string
          schedule?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          program_type?: string
          schedule?: string | null
        }
        Relationships: []
      }
      cleaning_areas: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      cleaning_reports: {
        Row: {
          area: string
          cleaned_by: string
          created_at: string
          created_by: string | null
          date: string
          id: string
          inspected_by: string | null
          remarks: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          area: string
          cleaned_by: string
          created_at?: string
          created_by?: string | null
          date?: string
          id?: string
          inspected_by?: string | null
          remarks?: string | null
          status?: string
        }
        Update: {
          area?: string
          cleaned_by?: string
          created_at?: string
          created_by?: string | null
          date?: string
          id?: string
          inspected_by?: string | null
          remarks?: string | null
          status?: string
        }
        Relationships: []
      }
      daily_logs: {
        Row: {
          created_at: string
          created_by: string | null
          date: string
          homework: string | null
          id: string
          next_target: string | null
          notes: string | null
          program: string
          rating: number
          student_id: string
          subject: string
          teacher_id: string | null
          topic: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          date?: string
          homework?: string | null
          id?: string
          next_target?: string | null
          notes?: string | null
          program?: string
          rating?: number
          student_id: string
          subject?: string
          teacher_id?: string | null
          topic?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          date?: string
          homework?: string | null
          id?: string
          next_target?: string | null
          notes?: string | null
          program?: string
          rating?: number
          student_id?: string
          subject?: string
          teacher_id?: string | null
          topic?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_logs_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_logs_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
        ]
      }
      dua_catalog: {
        Row: {
          arabic_text: string | null
          category: string
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          translation: string | null
        }
        ComputedFields: never
        Insert: {
          arabic_text?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          translation?: string | null
        }
        Update: {
          arabic_text?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          translation?: string | null
        }
        Relationships: []
      }
      dua_tracking: {
        Row: {
          category: string | null
          created_at: string
          created_by: string | null
          dua_name: string
          id: string
          memorized: boolean
          remarks: string | null
          student_id: string
          teacher_id: string | null
          tested_on: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          dua_name: string
          id?: string
          memorized?: boolean
          remarks?: string | null
          student_id: string
          teacher_id?: string | null
          tested_on?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          dua_name?: string
          id?: string
          memorized?: boolean
          remarks?: string | null
          student_id?: string
          teacher_id?: string | null
          tested_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dua_tracking_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dua_tracking_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback: {
        Row: {
          category: string
          comment: string
          created_at: string
          id: string
          rating: number
          received_by: string | null
          resolution_note: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: string
          submitter_address: string | null
          submitter_affiliation: string | null
          submitter_contact: string | null
          submitter_id: string
          submitter_name: string | null
          target_id: string | null
          target_label: string | null
          target_type: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          comment: string
          created_at?: string
          id?: string
          rating: number
          received_by?: string | null
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          submitter_address?: string | null
          submitter_affiliation?: string | null
          submitter_contact?: string | null
          submitter_id: string
          submitter_name?: string | null
          target_id?: string | null
          target_label?: string | null
          target_type?: string | null
          updated_at?: string
        }
        Update: {
          category?: string
          comment?: string
          created_at?: string
          id?: string
          rating?: number
          received_by?: string | null
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          submitter_address?: string | null
          submitter_affiliation?: string | null
          submitter_contact?: string | null
          submitter_id?: string
          submitter_name?: string | null
          target_id?: string | null
          target_label?: string | null
          target_type?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      hadees_catalog: {
        Row: {
          category: string | null
          created_at: string
          created_by: string | null
          hadees_text: string
          id: string
          is_active: boolean
          reference: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          hadees_text: string
          id?: string
          is_active?: boolean
          reference?: string | null
          sort_order?: number
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          hadees_text?: string
          id?: string
          is_active?: boolean
          reference?: string | null
          sort_order?: number
        }
        Relationships: []
      }
      hadees_tracking: {
        Row: {
          created_at: string
          created_by: string | null
          hadees_text: string
          id: string
          memorized: boolean
          reference: string | null
          remarks: string | null
          student_id: string
          teacher_id: string | null
          tested_on: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          hadees_text: string
          id?: string
          memorized?: boolean
          reference?: string | null
          remarks?: string | null
          student_id: string
          teacher_id?: string | null
          tested_on?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          hadees_text?: string
          id?: string
          memorized?: boolean
          reference?: string | null
          remarks?: string | null
          student_id?: string
          teacher_id?: string | null
          tested_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hadees_tracking_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hadees_tracking_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
        ]
      }
      hifz_tracking: {
        Row: {
          completed_on: string | null
          created_at: string
          created_by: string | null
          id: string
          manzil: string | null
          mistakes_count: number | null
          para_number: number | null
          revision_due_date: string | null
          sabaq: string | null
          sabaqi: string | null
          started_on: string | null
          student_id: string
          surah_name: string
          target: string | null
          teacher_id: string | null
          teacher_notes: string | null
        }
        ComputedFields: never
        Insert: {
          completed_on?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          manzil?: string | null
          mistakes_count?: number | null
          para_number?: number | null
          revision_due_date?: string | null
          sabaq?: string | null
          sabaqi?: string | null
          started_on?: string | null
          student_id: string
          surah_name: string
          target?: string | null
          teacher_id?: string | null
          teacher_notes?: string | null
        }
        Update: {
          completed_on?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          manzil?: string | null
          mistakes_count?: number | null
          para_number?: number | null
          revision_due_date?: string | null
          sabaq?: string | null
          sabaqi?: string | null
          started_on?: string | null
          student_id?: string
          surah_name?: string
          target?: string | null
          teacher_id?: string | null
          teacher_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hifz_tracking_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hifz_tracking_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
        ]
      }
      learning_outcomes: {
        Row: {
          class_level: string
          created_at: string
          id: string
          outcome_text: string
          sort_order: number
          subject: string
        }
        ComputedFields: never
        Insert: {
          class_level: string
          created_at?: string
          id?: string
          outcome_text: string
          sort_order?: number
          subject: string
        }
        Update: {
          class_level?: string
          created_at?: string
          id?: string
          outcome_text?: string
          sort_order?: number
          subject?: string
        }
        Relationships: []
      }
      lesson_plans: {
        Row: {
          activities: string | null
          class_level: string
          created_at: string
          created_by: string | null
          day_of_week: string
          homework: string | null
          id: string
          notes: string | null
          objectives: string | null
          resources: string | null
          status: string
          subject: string
          teacher_id: string | null
          topic: string
          updated_at: string
          week_start_date: string
        }
        ComputedFields: never
        Insert: {
          activities?: string | null
          class_level: string
          created_at?: string
          created_by?: string | null
          day_of_week: string
          homework?: string | null
          id?: string
          notes?: string | null
          objectives?: string | null
          resources?: string | null
          status?: string
          subject: string
          teacher_id?: string | null
          topic?: string
          updated_at?: string
          week_start_date: string
        }
        Update: {
          activities?: string | null
          class_level?: string
          created_at?: string
          created_by?: string | null
          day_of_week?: string
          homework?: string | null
          id?: string
          notes?: string | null
          objectives?: string | null
          resources?: string | null
          status?: string
          subject?: string
          teacher_id?: string | null
          topic?: string
          updated_at?: string
          week_start_date?: string
        }
        Relationships: []
      }
      nazra_tracking: {
        Row: {
          created_at: string
          created_by: string | null
          current_level: string | null
          date: string
          fluency_rating: number | null
          id: string
          last_lesson: string | null
          mistakes_count: number | null
          next_lesson_target: string | null
          student_id: string
          tajweed_notes: string | null
          teacher_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          current_level?: string | null
          date?: string
          fluency_rating?: number | null
          id?: string
          last_lesson?: string | null
          mistakes_count?: number | null
          next_lesson_target?: string | null
          student_id: string
          tajweed_notes?: string | null
          teacher_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          current_level?: string | null
          date?: string
          fluency_rating?: number | null
          id?: string
          last_lesson?: string | null
          mistakes_count?: number | null
          next_lesson_target?: string | null
          student_id?: string
          tajweed_notes?: string | null
          teacher_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "nazra_tracking_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nazra_tracking_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
        ]
      }
      pbl_execution_photos: {
        Row: {
          caption: string | null
          created_at: string
          created_by: string | null
          execution_id: string
          id: string
          photo_url: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          created_by?: string | null
          execution_id: string
          id?: string
          photo_url: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          created_by?: string | null
          execution_id?: string
          id?: string
          photo_url?: string
        }
        Relationships: []
      }
      pbl_executions: {
        Row: {
          class_level: string | null
          created_at: string
          created_by: string | null
          end_date: string | null
          id: string
          project_id: string
          rating: number | null
          reflection: string | null
          start_date: string
          status: string
          student_id: string
          teacher_feedback: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class_level?: string | null
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          id?: string
          project_id: string
          rating?: number | null
          reflection?: string | null
          start_date?: string
          status?: string
          student_id: string
          teacher_feedback?: string | null
          updated_at?: string
        }
        Update: {
          class_level?: string | null
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          id?: string
          project_id?: string
          rating?: number | null
          reflection?: string | null
          start_date?: string
          status?: string
          student_id?: string
          teacher_feedback?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      pbl_projects: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          duration_days: number | null
          grade_level: string | null
          id: string
          is_active: boolean
          materials: string | null
          objectives: string | null
          subject: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          duration_days?: number | null
          grade_level?: string | null
          id?: string
          is_active?: boolean
          materials?: string | null
          objectives?: string | null
          subject?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          duration_days?: number | null
          grade_level?: string | null
          id?: string
          is_active?: boolean
          materials?: string | null
          objectives?: string | null
          subject?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      petty_cash: {
        Row: {
          amount: number
          approved_by: string | null
          category: string
          created_at: string
          created_by: string | null
          date: string
          description: string
          entry_type: string
          id: string
          notes: string | null
          paid_to: string | null
          receipt_number: string | null
          received_from: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          approved_by?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          date?: string
          description: string
          entry_type?: string
          id?: string
          notes?: string | null
          paid_to?: string | null
          receipt_number?: string | null
          received_from?: string | null
        }
        Update: {
          amount?: number
          approved_by?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          date?: string
          description?: string
          entry_type?: string
          id?: string
          notes?: string | null
          paid_to?: string | null
          receipt_number?: string | null
          received_from?: string | null
        }
        Relationships: []
      }
      petty_cash_categories: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          type?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          type?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ro_plant_expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          created_by: string | null
          date: string
          description: string
          id: string
          notes: string | null
          vendor: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          category?: string
          created_at?: string
          created_by?: string | null
          date?: string
          description?: string
          id?: string
          notes?: string | null
          vendor?: string | null
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          created_by?: string | null
          date?: string
          description?: string
          id?: string
          notes?: string | null
          vendor?: string | null
        }
        Relationships: []
      }
      ro_plant_sales: {
        Row: {
          created_at: string
          created_by: string | null
          customer_name: string
          date: string
          gallons_sold: number
          id: string
          notes: string | null
          payment_status: string
          rate_per_gallon: number
          total_amount: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          customer_name?: string
          date?: string
          gallons_sold?: number
          id?: string
          notes?: string | null
          payment_status?: string
          rate_per_gallon?: number
          total_amount?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          customer_name?: string
          date?: string
          gallons_sold?: number
          id?: string
          notes?: string | null
          payment_status?: string
          rate_per_gallon?: number
          total_amount?: number
        }
        Relationships: []
      }
      seerat_progress: {
        Row: {
          assessment_notes: string | null
          completed: boolean
          completed_on: string | null
          created_at: string
          created_by: string | null
          id: string
          reflection: string | null
          student_id: string
          teacher_id: string | null
          topic: string
        }
        ComputedFields: never
        Insert: {
          assessment_notes?: string | null
          completed?: boolean
          completed_on?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          reflection?: string | null
          student_id: string
          teacher_id?: string | null
          topic: string
        }
        Update: {
          assessment_notes?: string | null
          completed?: boolean
          completed_on?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          reflection?: string | null
          student_id?: string
          teacher_id?: string | null
          topic?: string
        }
        Relationships: [
          {
            foreignKeyName: "seerat_progress_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seerat_progress_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
        ]
      }
      seerat_topics: {
        Row: {
          category: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          sort_order?: number
          title: string
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      staff_attendance: {
        Row: {
          created_at: string
          date: string
          id: string
          marked_by: string | null
          program: string
          remarks: string | null
          status: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date?: string
          id?: string
          marked_by?: string | null
          program?: string
          remarks?: string | null
          status?: string
          teacher_id: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          marked_by?: string | null
          program?: string
          remarks?: string | null
          status?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_attendance_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
        ]
      }
      student_outcome_assessments: {
        Row: {
          achievement_level: string
          assessed_by: string | null
          assessed_date: string
          created_at: string
          id: string
          learning_outcome_id: string
          remarks: string | null
          student_id: string
          term: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          achievement_level?: string
          assessed_by?: string | null
          assessed_date?: string
          created_at?: string
          id?: string
          learning_outcome_id: string
          remarks?: string | null
          student_id: string
          term?: string
          updated_at?: string
        }
        Update: {
          achievement_level?: string
          assessed_by?: string | null
          assessed_date?: string
          created_at?: string
          id?: string
          learning_outcome_id?: string
          remarks?: string | null
          student_id?: string
          term?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_outcome_assessments_learning_outcome_id_fkey"
            columns: ["learning_outcome_id"]
            isOneToOne: false
            referencedRelation: "learning_outcomes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_outcome_assessments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_promotions: {
        Row: {
          academic_year: string | null
          approved_at: string | null
          approved_by: string | null
          created_at: string
          from_class: string
          from_section: string
          id: string
          notes: string | null
          requested_at: string
          requested_by: string | null
          status: string
          student_id: string
          to_class: string
          to_section: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year?: string | null
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          from_class?: string
          from_section?: string
          id?: string
          notes?: string | null
          requested_at?: string
          requested_by?: string | null
          status?: string
          student_id: string
          to_class: string
          to_section?: string
          updated_at?: string
        }
        Update: {
          academic_year?: string | null
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          from_class?: string
          from_section?: string
          id?: string
          notes?: string | null
          requested_at?: string
          requested_by?: string | null
          status?: string
          student_id?: string
          to_class?: string
          to_section?: string
          updated_at?: string
        }
        Relationships: []
      }
      students: {
        Row: {
          address: string | null
          admission_date: string
          class_level: string
          created_at: string
          dob: string | null
          emergency_contact: string | null
          father_name: string
          full_name: string
          gender: string
          guardian_nic_uploaded_by: string | null
          guardian_nic_url: string | null
          id: string
          mother_name: string | null
          phone: string | null
          photo_uploaded_by: string | null
          photo_url: string | null
          programs: string[]
          section: string
          status: string
          student_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          admission_date?: string
          class_level?: string
          created_at?: string
          dob?: string | null
          emergency_contact?: string | null
          father_name?: string
          full_name: string
          gender?: string
          guardian_nic_uploaded_by?: string | null
          guardian_nic_url?: string | null
          id?: string
          mother_name?: string | null
          phone?: string | null
          photo_uploaded_by?: string | null
          photo_url?: string | null
          programs?: string[]
          section?: string
          status?: string
          student_code: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          admission_date?: string
          class_level?: string
          created_at?: string
          dob?: string | null
          emergency_contact?: string | null
          father_name?: string
          full_name?: string
          gender?: string
          guardian_nic_uploaded_by?: string | null
          guardian_nic_url?: string | null
          id?: string
          mother_name?: string | null
          phone?: string | null
          photo_uploaded_by?: string | null
          photo_url?: string | null
          programs?: string[]
          section?: string
          status?: string
          student_code?: string
          updated_at?: string
        }
        Relationships: []
      }
      teachers: {
        Row: {
          created_at: string
          id: string
          name: string
          phone: string | null
          programs: string[]
          status: string
          subjects: string[]
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          phone?: string | null
          programs?: string[]
          status?: string
          subjects?: string[]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          phone?: string | null
          programs?: string[]
          status?: string
          subjects?: string[]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      training_assignments: {
        Row: {
          assigned_by: string | null
          assigned_on: string
          created_at: string
          due_date: string | null
          id: string
          notes: string | null
          status: string
          teacher_id: string
          topic_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          assigned_on?: string
          created_at?: string
          due_date?: string | null
          id?: string
          notes?: string | null
          status?: string
          teacher_id: string
          topic_id: string
        }
        Update: {
          assigned_by?: string | null
          assigned_on?: string
          created_at?: string
          due_date?: string | null
          id?: string
          notes?: string | null
          status?: string
          teacher_id?: string
          topic_id?: string
        }
        Relationships: []
      }
      training_reflection_photos: {
        Row: {
          caption: string | null
          created_at: string
          created_by: string | null
          id: string
          photo_url: string
          reflection_id: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          photo_url: string
          reflection_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          photo_url?: string
          reflection_id?: string
        }
        Relationships: []
      }
      training_reflections: {
        Row: {
          admin_feedback: string | null
          admin_rating: number | null
          assignment_id: string
          created_at: string
          id: string
          reflection: string
          submitted_by: string | null
          submitted_on: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_feedback?: string | null
          admin_rating?: number | null
          assignment_id: string
          created_at?: string
          id?: string
          reflection: string
          submitted_by?: string | null
          submitted_on?: string
          updated_at?: string
        }
        Update: {
          admin_feedback?: string | null
          admin_rating?: number | null
          assignment_id?: string
          created_at?: string
          id?: string
          reflection?: string
          submitted_by?: string | null
          submitted_on?: string
          updated_at?: string
        }
        Relationships: []
      }
      training_session_attendees: {
        Row: {
          created_at: string
          id: string
          remarks: string | null
          session_id: string
          status: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          remarks?: string | null
          session_id: string
          status?: string
          teacher_id: string
        }
        Update: {
          created_at?: string
          id?: string
          remarks?: string | null
          session_id?: string
          status?: string
          teacher_id?: string
        }
        Relationships: []
      }
      training_sessions: {
        Row: {
          created_at: string
          created_by: string | null
          date: string
          duration_minutes: number | null
          id: string
          location: string | null
          notes: string | null
          session_type: string
          topic: string
          trainer: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          date?: string
          duration_minutes?: number | null
          id?: string
          location?: string | null
          notes?: string | null
          session_type?: string
          topic: string
          trainer?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          date?: string
          duration_minutes?: number | null
          id?: string
          location?: string | null
          notes?: string | null
          session_type?: string
          topic?: string
          trainer?: string | null
        }
        Relationships: []
      }
      training_topics: {
        Row: {
          category: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          sort_order?: number
          title: string
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      training_videos: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          sort_order: number
          title: string
          topic_id: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          sort_order?: number
          title: string
          topic_id: string
          url: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          sort_order?: number
          title?: string
          topic_id?: string
          url?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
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
      is_admin: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "admin"
        | "academic_coordinator"
        | "tarbiyah_coordinator"
        | "teacher"
        | "parent"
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
      app_role: [
        "super_admin",
        "admin",
        "academic_coordinator",
        "tarbiyah_coordinator",
        "teacher",
        "parent",
      ],
    },
  },
} as const
