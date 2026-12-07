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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      activity_events: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          metadata: NonNullable<Json>
          org_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          metadata?: NonNullable<Json>
          org_id: string
          workspace_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          metadata?: NonNullable<Json>
          org_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_events_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_events_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_runs: {
        Row: {
          agent_key: string
          created_at: string
          depth: number
          error: string | null
          finished_at: string | null
          id: string
          org_id: string
          status: string
          summary: string | null
          user_id: string
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          agent_key: string
          created_at?: string
          depth?: number
          error?: string | null
          finished_at?: string | null
          id?: string
          org_id: string
          status?: string
          summary?: string | null
          user_id: string
          workspace_id?: string | null
        }
        Update: {
          agent_key?: string
          created_at?: string
          depth?: number
          error?: string | null
          finished_at?: string | null
          id?: string
          org_id?: string
          status?: string
          summary?: string | null
          user_id?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_runs_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_runs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_call_receipts: {
        Row: {
          actual_credits: number | null
          cost_estimate_eur: number | null
          created_at: string
          delivered_at: string | null
          diagnostic_ids: NonNullable<Json>
          dispatch_key: string
          input_tokens: number | null
          lease_expires_at: string
          model: string | null
          org_id: string
          output_tokens: number | null
          provider: string | null
          provider_request_id: string | null
          response_text: string | null
          run_id: string
          state: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          actual_credits?: number | null
          cost_estimate_eur?: number | null
          created_at?: string
          delivered_at?: string | null
          diagnostic_ids?: NonNullable<Json>
          dispatch_key?: string
          input_tokens?: number | null
          lease_expires_at?: string
          model?: string | null
          org_id: string
          output_tokens?: number | null
          provider?: string | null
          provider_request_id?: string | null
          response_text?: string | null
          run_id: string
          state?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          actual_credits?: number | null
          cost_estimate_eur?: number | null
          created_at?: string
          delivered_at?: string | null
          diagnostic_ids?: NonNullable<Json>
          dispatch_key?: string
          input_tokens?: number | null
          lease_expires_at?: string
          model?: string | null
          org_id?: string
          output_tokens?: number | null
          provider?: string | null
          provider_request_id?: string | null
          response_text?: string | null
          run_id?: string
          state?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_call_receipts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_call_receipts_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: true
            referencedRelation: "agent_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_call_receipts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_credit_reservations: {
        Row: {
          charged: number | null
          created_at: string
          org_id: string
          reserved: number
          run_id: string
          settled_at: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          charged?: number | null
          created_at?: string
          org_id: string
          reserved: number
          run_id: string
          settled_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          charged?: number | null
          created_at?: string
          org_id?: string
          reserved?: number
          run_id?: string
          settled_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_credit_reservations_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_credit_reservations_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: true
            referencedRelation: "agent_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_usage_events: {
        Row: {
          cost_estimate_eur: number
          created_at: string
          credits_charged: number
          id: number
          input_tokens: number
          model: string
          org_id: string
          output_tokens: number
          provider: string
          run_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cost_estimate_eur?: number
          created_at?: string
          credits_charged?: number
          id?: never
          input_tokens?: number
          model: string
          org_id: string
          output_tokens?: number
          provider: string
          run_id?: string | null
          user_id: string
        }
        Update: {
          cost_estimate_eur?: number
          created_at?: string
          credits_charged?: number
          id?: never
          input_tokens?: number
          model?: string
          org_id?: string
          output_tokens?: number
          provider?: string
          run_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_usage_events_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_usage_events_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "agent_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      approvals: {
        Row: {
          capability_key: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          expected_impact: string | null
          id: string
          org_id: string
          payload: NonNullable<Json>
          reasoning: string | null
          requested_by: string
          risk: string
          run_id: string | null
          status: Database["public"]["Enums"]["approval_status"]
          title: string
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          capability_key: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          expected_impact?: string | null
          id?: string
          org_id: string
          payload?: NonNullable<Json>
          reasoning?: string | null
          requested_by: string
          risk?: string
          run_id?: string | null
          status?: Database["public"]["Enums"]["approval_status"]
          title: string
          workspace_id?: string | null
        }
        Update: {
          capability_key?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          expected_impact?: string | null
          id?: string
          org_id?: string
          payload?: NonNullable<Json>
          reasoning?: string | null
          requested_by?: string
          risk?: string
          run_id?: string | null
          status?: Database["public"]["Enums"]["approval_status"]
          title?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "approvals_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approvals_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "agent_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approvals_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      attribution_touchpoints: {
        Row: {
          campaign_id: string | null
          channel: string
          created_at: string
          created_by: string
          evidence: string
          id: string
          initiative_id: string | null
          org_id: string
          request_key: string
          retracted_at: string | null
          retracted_by: string | null
          revenue_event_id: string
          source: string
          source_ref: string
          touched_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          channel?: string
          created_at?: string
          created_by?: string
          evidence: string
          id?: string
          initiative_id?: string | null
          org_id: string
          request_key: string
          retracted_at?: string | null
          retracted_by?: string | null
          revenue_event_id: string
          source: string
          source_ref?: string
          touched_at: string
          workspace_id: string
        }
        Update: {
          campaign_id?: string | null
          channel?: string
          created_at?: string
          created_by?: string
          evidence?: string
          id?: string
          initiative_id?: string | null
          org_id?: string
          request_key?: string
          retracted_at?: string | null
          retracted_by?: string | null
          revenue_event_id?: string
          source?: string
          source_ref?: string
          touched_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attribution_touchpoints_campaign_id_org_id_workspace_id_fkey"
            columns: ["campaign_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "attribution_touchpoints_initiative_id_org_id_workspace_id_fkey"
            columns: ["initiative_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_initiatives"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "attribution_touchpoints_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attribution_touchpoints_revenue_event_id_org_id_workspace__fkey"
            columns: ["revenue_event_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "revenue_events"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "attribution_touchpoints_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: number
          metadata: NonNullable<Json>
          org_id: string | null
          target_id: string | null
          target_type: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: never
          metadata?: NonNullable<Json>
          org_id?: string | null
          target_id?: string | null
          target_type?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: never
          metadata?: NonNullable<Json>
          org_id?: string | null
          target_id?: string | null
          target_type?: string | null
        }
        Relationships: []
      }
      billing_events: {
        Row: {
          environment: string
          event_id: string
          event_type: string
          org_id: string | null
          received_at: string
        }
        ComputedFields: never
        Insert: {
          environment: string
          event_id: string
          event_type: string
          org_id?: string | null
          received_at?: string
        }
        Update: {
          environment?: string
          event_id?: string
          event_type?: string
          org_id?: string | null
          received_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "billing_events_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_profiles: {
        Row: {
          address: string | null
          country: string | null
          legal_name: string | null
          org_id: string
          reverse_charge: boolean
          updated_at: string
          vat_id: string | null
          vat_validated: boolean
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          country?: string | null
          legal_name?: string | null
          org_id: string
          reverse_charge?: boolean
          updated_at?: string
          vat_id?: string | null
          vat_validated?: boolean
        }
        Update: {
          address?: string | null
          country?: string | null
          legal_name?: string | null
          org_id?: string
          reverse_charge?: boolean
          updated_at?: string
          vat_id?: string | null
          vat_validated?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "billing_profiles_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_lines: {
        Row: {
          actual: number
          channel: string
          created_at: string
          created_by: string
          currency: string
          goal_id: string | null
          hard_cap: number | null
          id: string
          initiative_id: string | null
          note: string
          org_id: string
          period_month: string
          planned: number
          unit_id: string | null
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          actual?: number
          channel: string
          created_at?: string
          created_by?: string
          currency?: string
          goal_id?: string | null
          hard_cap?: number | null
          id?: string
          initiative_id?: string | null
          note?: string
          org_id: string
          period_month: string
          planned?: number
          unit_id?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          actual?: number
          channel?: string
          created_at?: string
          created_by?: string
          currency?: string
          goal_id?: string | null
          hard_cap?: number | null
          id?: string
          initiative_id?: string | null
          note?: string
          org_id?: string
          period_month?: string
          planned?: number
          unit_id?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_lines_goal_id_org_id_workspace_id_fkey"
            columns: ["goal_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_goals"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "budget_lines_initiative_scope_fk"
            columns: ["initiative_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_initiatives"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "budget_lines_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_lines_unit_scope_fk"
            columns: ["unit_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "business_units"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "budget_lines_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      business_facts: {
        Row: {
          confidence: number | null
          created_at: string
          id: string
          key: string
          org_id: string
          source_ref: string | null
          source_type: Database["public"]["Enums"]["fact_source"]
          value: string
          verified: boolean
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          confidence?: number | null
          created_at?: string
          id?: string
          key: string
          org_id: string
          source_ref?: string | null
          source_type: Database["public"]["Enums"]["fact_source"]
          value: string
          verified?: boolean
          workspace_id: string
        }
        Update: {
          confidence?: number | null
          created_at?: string
          id?: string
          key?: string
          org_id?: string
          source_ref?: string | null
          source_type?: Database["public"]["Enums"]["fact_source"]
          value?: string
          verified?: boolean
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_facts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_facts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      business_profiles: {
        Row: {
          audiences: NonNullable<Json>
          business_model: string | null
          competitors: NonNullable<Json>
          description: string | null
          industry: string | null
          markets: NonNullable<Json>
          monthly_budget_eur: number | null
          objectives: NonNullable<Json>
          offerings: NonNullable<Json>
          onboarding_completed_at: string | null
          org_id: string
          reporting_currency: string
          updated_at: string
          website: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          audiences?: NonNullable<Json>
          business_model?: string | null
          competitors?: NonNullable<Json>
          description?: string | null
          industry?: string | null
          markets?: NonNullable<Json>
          monthly_budget_eur?: number | null
          objectives?: NonNullable<Json>
          offerings?: NonNullable<Json>
          onboarding_completed_at?: string | null
          org_id: string
          reporting_currency?: string
          updated_at?: string
          website?: string | null
          workspace_id: string
        }
        Update: {
          audiences?: NonNullable<Json>
          business_model?: string | null
          competitors?: NonNullable<Json>
          description?: string | null
          industry?: string | null
          markets?: NonNullable<Json>
          monthly_budget_eur?: number | null
          objectives?: NonNullable<Json>
          offerings?: NonNullable<Json>
          onboarding_completed_at?: string | null
          org_id?: string
          reporting_currency?: string
          updated_at?: string
          website?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_profiles_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_profiles_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: true
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      business_units: {
        Row: {
          archived: boolean
          created_at: string
          created_by: string
          id: string
          kind: string
          name: string
          org_id: string
          parent_id: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          created_at?: string
          created_by?: string
          id?: string
          kind: string
          name: string
          org_id: string
          parent_id?: string | null
          workspace_id: string
        }
        Update: {
          archived?: boolean
          created_at?: string
          created_by?: string
          id?: string
          kind?: string
          name?: string
          org_id?: string
          parent_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_units_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_units_parent_id_org_id_workspace_id_fkey"
            columns: ["parent_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "business_units"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "business_units_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          audience: string
          budget_eur: number
          category: string
          channels: string[]
          created_at: string
          created_by: string
          description: string
          end_date: string | null
          goal_id: string | null
          id: string
          objective: string
          org_id: string
          owner_id: string | null
          priority: string
          results: string
          source_message_id: string | null
          start_date: string | null
          status: string
          title: string
          unit_id: string | null
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          budget_eur?: number
          category?: string
          channels?: string[]
          created_at?: string
          created_by?: string
          description?: string
          end_date?: string | null
          goal_id?: string | null
          id?: string
          objective?: string
          org_id: string
          owner_id?: string | null
          priority?: string
          results?: string
          source_message_id?: string | null
          start_date?: string | null
          status?: string
          title: string
          unit_id?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          audience?: string
          budget_eur?: number
          category?: string
          channels?: string[]
          created_at?: string
          created_by?: string
          description?: string
          end_date?: string | null
          goal_id?: string | null
          id?: string
          objective?: string
          org_id?: string
          owner_id?: string | null
          priority?: string
          results?: string
          source_message_id?: string | null
          start_date?: string | null
          status?: string
          title?: string
          unit_id?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_goal_fk"
            columns: ["goal_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_goals"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "campaigns_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaigns_source_message_id_fkey"
            columns: ["source_message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaigns_unit_scope_fk"
            columns: ["unit_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "business_units"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "campaigns_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      competitor_observations: {
        Row: {
          category: string
          competitor_id: string
          created_at: string
          created_by: string
          goal_id: string | null
          id: string
          kind: string
          observed_at: string
          org_id: string
          review_status: string
          snapshot_id: string | null
          source_url: string
          statement: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          competitor_id: string
          created_at?: string
          created_by?: string
          goal_id?: string | null
          id?: string
          kind: string
          observed_at?: string
          org_id: string
          review_status?: string
          snapshot_id?: string | null
          source_url?: string
          statement: string
          workspace_id: string
        }
        Update: {
          category?: string
          competitor_id?: string
          created_at?: string
          created_by?: string
          goal_id?: string | null
          id?: string
          kind?: string
          observed_at?: string
          org_id?: string
          review_status?: string
          snapshot_id?: string | null
          source_url?: string
          statement?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "competitor_observations_competitor_id_org_id_workspace_id_fkey"
            columns: ["competitor_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "competitors"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "competitor_observations_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "growth_goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competitor_observations_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: false
            referencedRelation: "competitor_snapshots"
            referencedColumns: ["id"]
          },
        ]
      }
      competitor_snapshots: {
        Row: {
          competitor_id: string
          created_at: string
          created_by: string
          id: string
          org_id: string
          pages: NonNullable<Json>
          site_url: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          competitor_id: string
          created_at?: string
          created_by?: string
          id?: string
          org_id: string
          pages?: NonNullable<Json>
          site_url: string
          workspace_id: string
        }
        Update: {
          competitor_id?: string
          created_at?: string
          created_by?: string
          id?: string
          org_id?: string
          pages?: NonNullable<Json>
          site_url?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "competitor_snapshots_competitor_id_org_id_workspace_id_fkey"
            columns: ["competitor_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "competitors"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
        ]
      }
      competitors: {
        Row: {
          category: string
          created_at: string
          created_by: string
          id: string
          location: string
          market: string
          name: string
          notes: string
          org_id: string
          status: string
          updated_at: string
          website: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by?: string
          id?: string
          location?: string
          market?: string
          name: string
          notes?: string
          org_id: string
          status?: string
          updated_at?: string
          website?: string
          workspace_id: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string
          id?: string
          location?: string
          market?: string
          name?: string
          notes?: string
          org_id?: string
          status?: string
          updated_at?: string
          website?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "competitors_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competitors_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      connector_connections: {
        Row: {
          account_label: string | null
          config: NonNullable<Json>
          connected_at: string | null
          connected_by: string | null
          connector_key: string
          created_at: string
          expires_at: string | null
          granted_levels: string[]
          id: string
          last_checked_at: string | null
          last_error: string | null
          last_sync_at: string | null
          org_id: string
          scopes: string[]
          simulated: boolean | null
          status: string
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_label?: string | null
          config?: NonNullable<Json>
          connected_at?: string | null
          connected_by?: string | null
          connector_key: string
          created_at?: string
          expires_at?: string | null
          granted_levels?: string[]
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          last_sync_at?: string | null
          org_id: string
          scopes?: string[]
          simulated?: never
          status?: string
          workspace_id?: string | null
        }
        Update: {
          account_label?: string | null
          config?: NonNullable<Json>
          connected_at?: string | null
          connected_by?: string | null
          connector_key?: string
          created_at?: string
          expires_at?: string | null
          granted_levels?: string[]
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          last_sync_at?: string | null
          org_id?: string
          scopes?: string[]
          simulated?: never
          status?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "connector_connections_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connector_connections_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      connector_credentials: {
        Row: {
          connection_id: string
          created_at: string
          created_by: string
          secret_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          connection_id: string
          created_at?: string
          created_by: string
          secret_id: string
          updated_at?: string
        }
        Update: {
          connection_id?: string
          created_at?: string
          created_by?: string
          secret_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "connector_credentials_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: true
            referencedRelation: "connector_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      connector_import_runs: {
        Row: {
          connector_key: string
          corrected_count: number
          created_count: number
          error: string | null
          finished_at: string | null
          id: string
          months: number
          org_id: string
          request_key: string
          skipped_count: number
          started_at: string
          started_by: string
          status: string
          unchanged_count: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          connector_key: string
          corrected_count?: number
          created_count?: number
          error?: string | null
          finished_at?: string | null
          id?: string
          months: number
          org_id: string
          request_key: string
          skipped_count?: number
          started_at?: string
          started_by: string
          status?: string
          unchanged_count?: number
          workspace_id: string
        }
        Update: {
          connector_key?: string
          corrected_count?: number
          created_count?: number
          error?: string | null
          finished_at?: string | null
          id?: string
          months?: number
          org_id?: string
          request_key?: string
          skipped_count?: number
          started_at?: string
          started_by?: string
          status?: string
          unchanged_count?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "connector_import_runs_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connector_import_runs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      content_assets: {
        Row: {
          campaign_id: string | null
          channel: string
          created_at: string
          created_by: string
          draft_body: string
          id: string
          org_id: string
          planned_date: string | null
          status: string
          title: string
          updated_at: string
          workspace_id: string
          writing_profile_id: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          channel?: string
          created_at?: string
          created_by?: string
          draft_body?: string
          id?: string
          org_id: string
          planned_date?: string | null
          status?: string
          title: string
          updated_at?: string
          workspace_id: string
          writing_profile_id?: string | null
        }
        Update: {
          campaign_id?: string | null
          channel?: string
          created_at?: string
          created_by?: string
          draft_body?: string
          id?: string
          org_id?: string
          planned_date?: string | null
          status?: string
          title?: string
          updated_at?: string
          workspace_id?: string
          writing_profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_assets_campaign_id_org_id_workspace_id_fkey"
            columns: ["campaign_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "content_assets_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_assets_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_assets_writing_profile_id_org_id_workspace_id_fkey"
            columns: ["writing_profile_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "writing_profiles"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
        ]
      }
      content_version_decisions: {
        Row: {
          body_hash: string
          decided_at: string
          decided_by: string
          decision: string
          id: string
          note: string
          org_id: string
          version_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          body_hash: string
          decided_at?: string
          decided_by: string
          decision: string
          id?: string
          note?: string
          org_id: string
          version_id: string
          workspace_id: string
        }
        Update: {
          body_hash?: string
          decided_at?: string
          decided_by?: string
          decision?: string
          id?: string
          note?: string
          org_id?: string
          version_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_version_decisions_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: true
            referencedRelation: "content_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      content_versions: {
        Row: {
          asset_id: string
          body: string
          created_at: string
          created_by: string
          id: string
          note: string
          org_id: string
          restored_from: string | null
          title: string
          version_no: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          asset_id: string
          body: string
          created_at?: string
          created_by: string
          id?: string
          note?: string
          org_id: string
          restored_from?: string | null
          title: string
          version_no: number
          workspace_id: string
        }
        Update: {
          asset_id?: string
          body?: string
          created_at?: string
          created_by?: string
          id?: string
          note?: string
          org_id?: string
          restored_from?: string | null
          title?: string
          version_no?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_versions_asset_id_org_id_workspace_id_fkey"
            columns: ["asset_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "content_assets"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "content_versions_restored_from_fkey"
            columns: ["restored_from"]
            isOneToOne: false
            referencedRelation: "content_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          org_id: string
          title: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          org_id: string
          title?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          org_id?: string
          title?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      coordinated_analyses: {
        Row: {
          conversation_id: string | null
          created_at: string
          error: string | null
          finished_at: string | null
          id: string
          input: NonNullable<Json>
          lease_expires_at: string
          message_id: string | null
          org_id: string
          partial_results: NonNullable<Json>
          receipt_protocol: boolean
          request_key: string
          run_ids: string[]
          status: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id?: string | null
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          input: NonNullable<Json>
          lease_expires_at?: string
          message_id?: string | null
          org_id: string
          partial_results?: NonNullable<Json>
          receipt_protocol?: boolean
          request_key: string
          run_ids: string[]
          status?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          conversation_id?: string | null
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          input?: NonNullable<Json>
          lease_expires_at?: string
          message_id?: string | null
          org_id?: string
          partial_results?: NonNullable<Json>
          receipt_protocol?: boolean
          request_key?: string
          run_ids?: string[]
          status?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coordinated_analyses_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coordinated_analyses_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coordinated_analyses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "coordinated_analyses_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_ledger: {
        Row: {
          created_at: string
          created_by: string | null
          delta: number
          id: number
          org_id: string
          reason: string
          ref: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          delta: number
          id?: never
          org_id: string
          reason: string
          ref?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          delta?: number
          id?: never
          org_id?: string
          reason?: string
          ref?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "credit_ledger_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_contacts: {
        Row: {
          company: string
          created_at: string
          created_by: string
          email: string
          id: string
          name: string
          notes: string
          org_id: string
          phone: string
          source: string
          status: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          company?: string
          created_at?: string
          created_by?: string
          email?: string
          id?: string
          name: string
          notes?: string
          org_id: string
          phone?: string
          source?: string
          status?: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          company?: string
          created_at?: string
          created_by?: string
          email?: string
          id?: string
          name?: string
          notes?: string
          org_id?: string
          phone?: string
          source?: string
          status?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_contacts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_contacts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_deals: {
        Row: {
          closed_at: string | null
          contact_id: string | null
          created_at: string
          created_by: string
          currency: string
          expected_close: string | null
          goal_id: string | null
          id: string
          lost_reason: string
          org_id: string
          stage: string
          title: string
          updated_at: string
          value: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string
          currency?: string
          expected_close?: string | null
          goal_id?: string | null
          id?: string
          lost_reason?: string
          org_id: string
          stage?: string
          title: string
          updated_at?: string
          value?: number
          workspace_id: string
        }
        Update: {
          closed_at?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string
          currency?: string
          expected_close?: string | null
          goal_id?: string | null
          id?: string
          lost_reason?: string
          org_id?: string
          stage?: string
          title?: string
          updated_at?: string
          value?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_deals_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_deals_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "growth_goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_deals_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_deals_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          created_at: string
          extracted_text: string | null
          id: string
          mime: string
          name: string
          org_id: string
          size_bytes: number
          status: string
          storage_path: string
          uploaded_by: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          extracted_text?: string | null
          id?: string
          mime: string
          name: string
          org_id: string
          size_bytes: number
          status?: string
          storage_path: string
          uploaded_by: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          extracted_text?: string | null
          id?: string
          mime?: string
          name?: string
          org_id?: string
          size_bytes?: number
          status?: string
          storage_path?: string
          uploaded_by?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      exchange_rates: {
        Row: {
          base_currency: string
          created_at: string
          created_by: string
          id: string
          kind: string
          org_id: string
          quote_currency: string
          rate: number
          rate_date: string
          source: string
        }
        ComputedFields: never
        Insert: {
          base_currency: string
          created_at?: string
          created_by?: string
          id?: string
          kind?: string
          org_id: string
          quote_currency: string
          rate: number
          rate_date: string
          source: string
        }
        Update: {
          base_currency?: string
          created_at?: string
          created_by?: string
          id?: string
          kind?: string
          org_id?: string
          quote_currency?: string
          rate?: number
          rate_date?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "exchange_rates_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      execution_conversions: {
        Row: {
          created_at: string
          created_by: string
          id: string
          kind: string
          org_id: string
          request_key: string
          result: NonNullable<Json>
          source_message_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          id?: string
          kind: string
          org_id: string
          request_key: string
          result: NonNullable<Json>
          source_message_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          kind?: string
          org_id?: string
          request_key?: string
          result?: NonNullable<Json>
          source_message_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "execution_conversions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "execution_conversions_source_message_id_fkey"
            columns: ["source_message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "execution_conversions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      execution_cycle_items: {
        Row: {
          cycle_id: string
          decision: string
          org_id: string
          rank: number
          reason: string
          run_id: string | null
          score: number
          task_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          cycle_id: string
          decision: string
          org_id: string
          rank: number
          reason: string
          run_id?: string | null
          score: number
          task_id: string
          workspace_id: string
        }
        Update: {
          cycle_id?: string
          decision?: string
          org_id?: string
          rank?: number
          reason?: string
          run_id?: string | null
          score?: number
          task_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "execution_cycle_items_cycle_id_org_id_workspace_id_fkey"
            columns: ["cycle_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "execution_cycles"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "execution_cycle_items_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "task_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "execution_cycle_items_task_id_org_id_workspace_id_fkey"
            columns: ["task_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
        ]
      }
      execution_cycles: {
        Row: {
          awaiting: number
          created_at: string
          finished_at: string | null
          id: string
          limits: NonNullable<Json>
          org_id: string
          queued: number
          reason: string
          request_key: string
          skipped: number
          started_by: string
          status: string
          stop_reason: string | null
          summary: Json | null
          trigger: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          awaiting?: number
          created_at?: string
          finished_at?: string | null
          id?: string
          limits: NonNullable<Json>
          org_id: string
          queued?: number
          reason: string
          request_key: string
          skipped?: number
          started_by: string
          status?: string
          stop_reason?: string | null
          summary?: Json | null
          trigger: string
          workspace_id: string
        }
        Update: {
          awaiting?: number
          created_at?: string
          finished_at?: string | null
          id?: string
          limits?: NonNullable<Json>
          org_id?: string
          queued?: number
          reason?: string
          request_key?: string
          skipped?: number
          started_by?: string
          status?: string
          stop_reason?: string | null
          summary?: Json | null
          trigger?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "execution_cycles_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "execution_cycles_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      execution_notes: {
        Row: {
          body: string
          completed: boolean
          content_type: string
          created_at: string
          created_by: string
          due_date: string | null
          entity_id: string
          entity_type: string
          id: string
          kind: string
          org_id: string
          related_id: string | null
          storage_path: string | null
          title: string
          user_id: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          completed?: boolean
          content_type?: string
          created_at?: string
          created_by?: string
          due_date?: string | null
          entity_id: string
          entity_type: string
          id?: string
          kind: string
          org_id: string
          related_id?: string | null
          storage_path?: string | null
          title?: string
          user_id?: string | null
          workspace_id: string
        }
        Update: {
          body?: string
          completed?: boolean
          content_type?: string
          created_at?: string
          created_by?: string
          due_date?: string | null
          entity_id?: string
          entity_type?: string
          id?: string
          kind?: string
          org_id?: string
          related_id?: string | null
          storage_path?: string | null
          title?: string
          user_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "execution_notes_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "execution_notes_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      execution_settings: {
        Row: {
          allowed_specialists: string[]
          daily_credit_cap: number | null
          max_attempts: number
          max_credits_per_run: number
          max_parallel: number
          mode: number
          monthly_credit_cap: number
          org_id: string
          pause_reason: string | null
          paused: boolean
          paused_at: string | null
          paused_by: string | null
          schedule: string
          schedule_hour: number
          timezone: string
          updated_at: string
          updated_by: string | null
          window_end: number | null
          window_start: number | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          allowed_specialists?: string[]
          daily_credit_cap?: number | null
          max_attempts?: number
          max_credits_per_run?: number
          max_parallel?: number
          mode?: number
          monthly_credit_cap?: number
          org_id: string
          pause_reason?: string | null
          paused?: boolean
          paused_at?: string | null
          paused_by?: string | null
          schedule?: string
          schedule_hour?: number
          timezone?: string
          updated_at?: string
          updated_by?: string | null
          window_end?: number | null
          window_start?: number | null
          workspace_id: string
        }
        Update: {
          allowed_specialists?: string[]
          daily_credit_cap?: number | null
          max_attempts?: number
          max_credits_per_run?: number
          max_parallel?: number
          mode?: number
          monthly_credit_cap?: number
          org_id?: string
          pause_reason?: string | null
          paused?: boolean
          paused_at?: string | null
          paused_by?: string | null
          schedule?: string
          schedule_hour?: number
          timezone?: string
          updated_at?: string
          updated_by?: string | null
          window_end?: number | null
          window_start?: number | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "execution_settings_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "execution_settings_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: true
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      external_actions: {
        Row: {
          action_type: string
          approval_mode: string | null
          attempts: number
          campaign_id: string | null
          connection_id: string
          created_at: string
          created_by: string
          currency: string | null
          decided_at: string | null
          decided_by: string | null
          decision_note: string
          description: string
          error: string | null
          estimated_cost: number | null
          evidence: NonNullable<Json>
          exec_key: string | null
          executed_at: string | null
          external_ref: string | null
          goal_id: string | null
          id: string
          initiative_id: string | null
          org_id: string
          payload: NonNullable<Json>
          plan_version_id: string | null
          project_id: string | null
          provider: string
          request_key: string
          required_level: string
          simulated: boolean
          specialist_key: string
          stage: string
          strategy_id: string | null
          task_id: string
          title: string
          updated_at: string
          verification: string
          verified_at: string | null
          workspace_id: string
          external_action_gate: string | null
        }
        ComputedFields: "external_action_gate"
        Insert: {
          action_type: string
          approval_mode?: string | null
          attempts?: number
          campaign_id?: string | null
          connection_id: string
          created_at?: string
          created_by: string
          currency?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string
          description?: string
          error?: string | null
          estimated_cost?: number | null
          evidence?: NonNullable<Json>
          exec_key?: string | null
          executed_at?: string | null
          external_ref?: string | null
          goal_id?: string | null
          id?: string
          initiative_id?: string | null
          org_id: string
          payload?: NonNullable<Json>
          plan_version_id?: string | null
          project_id?: string | null
          provider: string
          request_key: string
          required_level: string
          simulated: boolean
          specialist_key: string
          stage?: string
          strategy_id?: string | null
          task_id: string
          title: string
          updated_at?: string
          verification?: string
          verified_at?: string | null
          workspace_id: string
        }
        Update: {
          action_type?: string
          approval_mode?: string | null
          attempts?: number
          campaign_id?: string | null
          connection_id?: string
          created_at?: string
          created_by?: string
          currency?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string
          description?: string
          error?: string | null
          estimated_cost?: number | null
          evidence?: NonNullable<Json>
          exec_key?: string | null
          executed_at?: string | null
          external_ref?: string | null
          goal_id?: string | null
          id?: string
          initiative_id?: string | null
          org_id?: string
          payload?: NonNullable<Json>
          plan_version_id?: string | null
          project_id?: string | null
          provider?: string
          request_key?: string
          required_level?: string
          simulated?: boolean
          specialist_key?: string
          stage?: string
          strategy_id?: string | null
          task_id?: string
          title?: string
          updated_at?: string
          verification?: string
          verified_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_actions_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connector_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_actions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_actions_task_id_org_id_workspace_id_fkey"
            columns: ["task_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "external_actions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_experiments: {
        Row: {
          actual_result: string
          audience: string
          budget: number | null
          campaign_id: string | null
          conclusion: string
          control_n: number | null
          control_value: number | null
          created_at: string
          created_by: string
          currency: string | null
          decided_at: string | null
          decided_by: string | null
          decision_note: string
          duration_days: number
          ended_at: string | null
          evidence_strength: string | null
          expected_result: string
          goal_id: string | null
          hypothesis: string
          id: string
          intervention: string
          method: string
          metric_id: string | null
          objective: string
          org_id: string
          origin: string
          request_key: string
          risks: string
          started_at: string | null
          status: string
          success_metric: string
          title: string
          unit_id: string | null
          updated_at: string
          variant_n: number | null
          variant_value: number | null
          workspace_id: string
          z_score: number | null
        }
        ComputedFields: never
        Insert: {
          actual_result?: string
          audience?: string
          budget?: number | null
          campaign_id?: string | null
          conclusion?: string
          control_n?: number | null
          control_value?: number | null
          created_at?: string
          created_by?: string
          currency?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string
          duration_days: number
          ended_at?: string | null
          evidence_strength?: string | null
          expected_result?: string
          goal_id?: string | null
          hypothesis: string
          id?: string
          intervention: string
          method: string
          metric_id?: string | null
          objective?: string
          org_id: string
          origin?: string
          request_key: string
          risks?: string
          started_at?: string | null
          status?: string
          success_metric: string
          title: string
          unit_id?: string | null
          updated_at?: string
          variant_n?: number | null
          variant_value?: number | null
          workspace_id: string
          z_score?: number | null
        }
        Update: {
          actual_result?: string
          audience?: string
          budget?: number | null
          campaign_id?: string | null
          conclusion?: string
          control_n?: number | null
          control_value?: number | null
          created_at?: string
          created_by?: string
          currency?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string
          duration_days?: number
          ended_at?: string | null
          evidence_strength?: string | null
          expected_result?: string
          goal_id?: string | null
          hypothesis?: string
          id?: string
          intervention?: string
          method?: string
          metric_id?: string | null
          objective?: string
          org_id?: string
          origin?: string
          request_key?: string
          risks?: string
          started_at?: string | null
          status?: string
          success_metric?: string
          title?: string
          unit_id?: string | null
          updated_at?: string
          variant_n?: number | null
          variant_value?: number | null
          workspace_id?: string
          z_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "growth_experiments_campaign_id_org_id_workspace_id_fkey"
            columns: ["campaign_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "growth_experiments_goal_id_org_id_workspace_id_fkey"
            columns: ["goal_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_goals"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "growth_experiments_metric_id_org_id_workspace_id_fkey"
            columns: ["metric_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "metric_definitions"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "growth_experiments_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "growth_experiments_unit_id_org_id_workspace_id_fkey"
            columns: ["unit_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "business_units"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "growth_experiments_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_goals: {
        Row: {
          baseline: number | null
          created_at: string
          created_by: string
          current_value: number | null
          due_date: string | null
          id: string
          metric: string
          objective: string
          org_id: string
          priority: string
          rationale: string
          status: string
          target: number | null
          title: string
          unit_id: string | null
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          baseline?: number | null
          created_at?: string
          created_by?: string
          current_value?: number | null
          due_date?: string | null
          id?: string
          metric?: string
          objective?: string
          org_id: string
          priority?: string
          rationale?: string
          status?: string
          target?: number | null
          title: string
          unit_id?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          baseline?: number | null
          created_at?: string
          created_by?: string
          current_value?: number | null
          due_date?: string | null
          id?: string
          metric?: string
          objective?: string
          org_id?: string
          priority?: string
          rationale?: string
          status?: string
          target?: number | null
          title?: string
          unit_id?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_goals_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "growth_goals_unit_scope_fk"
            columns: ["unit_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "business_units"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "growth_goals_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_initiative_operations: {
        Row: {
          baseline_value: number | null
          blocker_note: string
          current_value: number | null
          due_date: string | null
          initiative_id: string
          org_id: string
          owner_id: string | null
          success_metric: string
          target_value: number | null
          updated_at: string
          updated_by: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          baseline_value?: number | null
          blocker_note?: string
          current_value?: number | null
          due_date?: string | null
          initiative_id: string
          org_id: string
          owner_id?: string | null
          success_metric?: string
          target_value?: number | null
          updated_at?: string
          updated_by?: string
          workspace_id: string
        }
        Update: {
          baseline_value?: number | null
          blocker_note?: string
          current_value?: number | null
          due_date?: string | null
          initiative_id?: string
          org_id?: string
          owner_id?: string | null
          success_metric?: string
          target_value?: number | null
          updated_at?: string
          updated_by?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_initiative_operations_initiative_id_org_id_workspac_fkey"
            columns: ["initiative_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_initiatives"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "growth_initiative_operations_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "growth_initiative_operations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_initiatives: {
        Row: {
          channel: string
          created_at: string
          detail: string
          effort: string
          goal_id: string
          id: string
          org_id: string
          plan_version_id: string
          project_id: string | null
          sort_order: number
          status: string
          target_week: number
          title: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          created_at?: string
          detail?: string
          effort?: string
          goal_id: string
          id?: string
          org_id: string
          plan_version_id: string
          project_id?: string | null
          sort_order: number
          status?: string
          target_week?: number
          title: string
          workspace_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          detail?: string
          effort?: string
          goal_id?: string
          id?: string
          org_id?: string
          plan_version_id?: string
          project_id?: string | null
          sort_order?: number
          status?: string
          target_week?: number
          title?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_initiatives_goal_id_org_id_workspace_id_fkey"
            columns: ["goal_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_goals"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "growth_initiatives_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "growth_initiatives_plan_version_id_org_id_workspace_id_fkey"
            columns: ["plan_version_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_plan_versions"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "growth_initiatives_project_scope_fk"
            columns: ["project_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "growth_initiatives_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_plan_decisions: {
        Row: {
          decided_at: string
          decided_by: string
          decision: string
          id: string
          note: string
          org_id: string
          plan_version_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          decided_at?: string
          decided_by: string
          decision: string
          id?: string
          note?: string
          org_id: string
          plan_version_id: string
          workspace_id: string
        }
        Update: {
          decided_at?: string
          decided_by?: string
          decision?: string
          id?: string
          note?: string
          org_id?: string
          plan_version_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_plan_decisions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "growth_plan_decisions_plan_version_id_org_id_workspace_id_fkey"
            columns: ["plan_version_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_plan_versions"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "growth_plan_decisions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_plan_versions: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string
          goal_id: string
          id: string
          org_id: string
          plan_snapshot: NonNullable<Json>
          status: string
          strategic_thesis: string
          strategy_id: string
          summary: string
          title: string
          version: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string
          goal_id: string
          id?: string
          org_id: string
          plan_snapshot: NonNullable<Json>
          status?: string
          strategic_thesis?: string
          strategy_id: string
          summary: string
          title: string
          version: number
          workspace_id: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string
          goal_id?: string
          id?: string
          org_id?: string
          plan_snapshot?: NonNullable<Json>
          status?: string
          strategic_thesis?: string
          strategy_id?: string
          summary?: string
          title?: string
          version?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_plan_versions_goal_id_org_id_workspace_id_fkey"
            columns: ["goal_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_goals"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "growth_plan_versions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "growth_plan_versions_strategy_id_fkey"
            columns: ["strategy_id"]
            isOneToOne: true
            referencedRelation: "growth_strategies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "growth_plan_versions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_strategies: {
        Row: {
          body: NonNullable<Json>
          created_at: string
          created_by: string
          goal_id: string
          id: string
          org_id: string
          request_key: string
          summary: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          body: NonNullable<Json>
          created_at?: string
          created_by?: string
          goal_id: string
          id?: string
          org_id: string
          request_key: string
          summary: string
          workspace_id: string
        }
        Update: {
          body?: NonNullable<Json>
          created_at?: string
          created_by?: string
          goal_id?: string
          id?: string
          org_id?: string
          request_key?: string
          summary?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_strategies_goal_id_org_id_workspace_id_fkey"
            columns: ["goal_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_goals"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "growth_strategies_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "growth_strategies_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_strategy_conversions: {
        Row: {
          created_at: string
          created_by: string
          id: string
          org_id: string
          project_id: string
          result: NonNullable<Json>
          strategy_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          id?: string
          org_id: string
          project_id: string
          result: NonNullable<Json>
          strategy_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          org_id?: string
          project_id?: string
          result?: NonNullable<Json>
          strategy_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_strategy_conversions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "growth_strategy_conversions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "growth_strategy_conversions_strategy_id_fkey"
            columns: ["strategy_id"]
            isOneToOne: true
            referencedRelation: "growth_strategies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "growth_strategy_conversions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          org_id: string
          role: Database["public"]["Enums"]["org_role"]
          token: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by: string
          org_id: string
          role?: Database["public"]["Enums"]["org_role"]
          token?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          org_id?: string
          role?: Database["public"]["Enums"]["org_role"]
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitations_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_decisions: {
        Row: {
          created_at: string
          created_by: string
          decision: string
          id: string
          note: string
          org_id: string
          submission_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          decision: string
          id?: string
          note: string
          org_id: string
          submission_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          decision?: string
          id?: string
          note?: string
          org_id?: string
          submission_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_decisions_submission_id_org_id_workspace_id_fkey"
            columns: ["submission_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "lead_submissions"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
        ]
      }
      lead_followups: {
        Row: {
          created_at: string
          created_by: string
          id: string
          org_id: string
          submission_id: string
          task_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          org_id: string
          submission_id: string
          task_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          org_id?: string
          submission_id?: string
          task_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_followups_submission_id_org_id_workspace_id_fkey"
            columns: ["submission_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "lead_submissions"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "lead_followups_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: true
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_forms: {
        Row: {
          active: boolean
          business_name: string
          copy: NonNullable<Json>
          created_at: string
          created_by: string
          daily_limit: number
          form_key: string
          hourly_limit: number
          id: string
          org_id: string
          privacy_url: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          business_name: string
          copy: NonNullable<Json>
          created_at?: string
          created_by: string
          daily_limit?: number
          form_key: string
          hourly_limit?: number
          id?: string
          org_id: string
          privacy_url: string
          workspace_id: string
        }
        Update: {
          active?: boolean
          business_name?: string
          copy?: NonNullable<Json>
          created_at?: string
          created_by?: string
          daily_limit?: number
          form_key?: string
          hourly_limit?: number
          id?: string
          org_id?: string
          privacy_url?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_forms_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_forms_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_sessions: {
        Row: {
          created_at: string
          form_id: string
          id: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          form_id: string
          id?: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          form_id?: string
          id?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_sessions_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "lead_forms"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_submissions: {
        Row: {
          attribution: NonNullable<Json>
          consent_text: string
          contact_id: string
          created_at: string
          email: string
          form_id: string
          id: string
          locale: string
          message: string
          name: string
          org_id: string
          payload_hash: string
          phone: string
          privacy_url: string
          request_id: string
          submission_day: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          attribution?: NonNullable<Json>
          consent_text: string
          contact_id: string
          created_at?: string
          email: string
          form_id: string
          id?: string
          locale: string
          message?: string
          name: string
          org_id: string
          payload_hash: string
          phone?: string
          privacy_url: string
          request_id: string
          submission_day: string
          workspace_id: string
        }
        Update: {
          attribution?: NonNullable<Json>
          consent_text?: string
          contact_id?: string
          created_at?: string
          email?: string
          form_id?: string
          id?: string
          locale?: string
          message?: string
          name?: string
          org_id?: string
          payload_hash?: string
          phone?: string
          privacy_url?: string
          request_id?: string
          submission_day?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_submissions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_submissions_form_id_org_id_workspace_id_fkey"
            columns: ["form_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "lead_forms"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          org_id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          org_id: string
          role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          org_id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      metric_definitions: {
        Row: {
          archived: boolean
          campaign_id: string | null
          category: string
          channel: string
          created_at: string
          created_by: string
          currency: string | null
          direction: string
          goal_id: string | null
          id: string
          initiative_id: string | null
          key: string
          label: string
          org_id: string
          unit: string
          unit_id: string | null
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          campaign_id?: string | null
          category?: string
          channel?: string
          created_at?: string
          created_by?: string
          currency?: string | null
          direction?: string
          goal_id?: string | null
          id?: string
          initiative_id?: string | null
          key: string
          label: string
          org_id: string
          unit: string
          unit_id?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          archived?: boolean
          campaign_id?: string | null
          category?: string
          channel?: string
          created_at?: string
          created_by?: string
          currency?: string | null
          direction?: string
          goal_id?: string | null
          id?: string
          initiative_id?: string | null
          key?: string
          label?: string
          org_id?: string
          unit?: string
          unit_id?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "metric_definitions_campaign_scope_fk"
            columns: ["campaign_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "metric_definitions_goal_id_org_id_workspace_id_fkey"
            columns: ["goal_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_goals"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "metric_definitions_initiative_id_org_id_workspace_id_fkey"
            columns: ["initiative_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_initiatives"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "metric_definitions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "metric_definitions_unit_scope_fk"
            columns: ["unit_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "business_units"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "metric_definitions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      optimization_proposals: {
        Row: {
          campaign_id: string | null
          category: string
          change: string
          created_at: string
          created_by: string
          currency: string | null
          decided_at: string | null
          decided_by: string | null
          decision_note: string
          est_cost: number | null
          est_credits: number | null
          evidence: NonNullable<Json>
          expected_impact: string
          goal_id: string | null
          id: string
          initiative_id: string | null
          measure_after: string | null
          measured_at: string | null
          metric_id: string | null
          org_id: string
          origin: string
          outcome: string | null
          outcome_note: string
          reason: string
          request_key: string
          required_level: string
          source_key: string
          status: string
          success_measure: string
          task_id: string | null
          title: string
          uncertainty: string
          unit_id: string | null
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          category: string
          change: string
          created_at?: string
          created_by?: string
          currency?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string
          est_cost?: number | null
          est_credits?: number | null
          evidence?: NonNullable<Json>
          expected_impact: string
          goal_id?: string | null
          id?: string
          initiative_id?: string | null
          measure_after?: string | null
          measured_at?: string | null
          metric_id?: string | null
          org_id: string
          origin: string
          outcome?: string | null
          outcome_note?: string
          reason: string
          request_key: string
          required_level?: string
          source_key?: string
          status?: string
          success_measure: string
          task_id?: string | null
          title: string
          uncertainty: string
          unit_id?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          campaign_id?: string | null
          category?: string
          change?: string
          created_at?: string
          created_by?: string
          currency?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string
          est_cost?: number | null
          est_credits?: number | null
          evidence?: NonNullable<Json>
          expected_impact?: string
          goal_id?: string | null
          id?: string
          initiative_id?: string | null
          measure_after?: string | null
          measured_at?: string | null
          metric_id?: string | null
          org_id?: string
          origin?: string
          outcome?: string | null
          outcome_note?: string
          reason?: string
          request_key?: string
          required_level?: string
          source_key?: string
          status?: string
          success_measure?: string
          task_id?: string | null
          title?: string
          uncertainty?: string
          unit_id?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "optimization_proposals_campaign_id_org_id_workspace_id_fkey"
            columns: ["campaign_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "optimization_proposals_goal_id_org_id_workspace_id_fkey"
            columns: ["goal_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_goals"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "optimization_proposals_initiative_id_org_id_workspace_id_fkey"
            columns: ["initiative_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_initiatives"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "optimization_proposals_metric_id_org_id_workspace_id_fkey"
            columns: ["metric_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "metric_definitions"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "optimization_proposals_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "optimization_proposals_task_id_org_id_workspace_id_fkey"
            columns: ["task_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "optimization_proposals_unit_id_org_id_workspace_id_fkey"
            columns: ["unit_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "business_units"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "optimization_proposals_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_members: {
        Row: {
          created_at: string
          org_id: string
          role: Database["public"]["Enums"]["org_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          org_id: string
          role?: Database["public"]["Enums"]["org_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          org_id?: string
          role?: Database["public"]["Enums"]["org_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          created_by: string
          id: string
          name: string
          parent_org_id: string | null
          status: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          name: string
          parent_org_id?: string | null
          status?: string
          type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          parent_org_id?: string | null
          status?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "organizations_parent_org_id_fkey"
            columns: ["parent_org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      performance_measurements: {
        Row: {
          corrects_id: string | null
          created_at: string
          created_by: string
          id: string
          kind: string
          metric_id: string
          note: string
          org_id: string
          period_end: string
          period_start: string
          request_key: string
          source: string
          source_ref: string
          value: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          corrects_id?: string | null
          created_at?: string
          created_by?: string
          id?: string
          kind: string
          metric_id: string
          note?: string
          org_id: string
          period_end: string
          period_start: string
          request_key: string
          source: string
          source_ref?: string
          value: number
          workspace_id: string
        }
        Update: {
          corrects_id?: string | null
          created_at?: string
          created_by?: string
          id?: string
          kind?: string
          metric_id?: string
          note?: string
          org_id?: string
          period_end?: string
          period_start?: string
          request_key?: string
          source?: string
          source_ref?: string
          value?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "performance_measurements_corrects_id_org_id_workspace_id_fkey"
            columns: ["corrects_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "performance_measurements"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "performance_measurements_metric_id_org_id_workspace_id_fkey"
            columns: ["metric_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "metric_definitions"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "performance_measurements_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "performance_measurements_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_entitlements: {
        Row: {
          feature_key: string
          limit_value: number | null
          plan_key: string
        }
        ComputedFields: never
        Insert: {
          feature_key: string
          limit_value?: number | null
          plan_key: string
        }
        Update: {
          feature_key?: string
          limit_value?: number | null
          plan_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_entitlements_plan_key_fkey"
            columns: ["plan_key"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["key"]
          },
        ]
      }
      plans: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          is_public: boolean
          key: string
          monthly_credits: number
          name: string
          price_monthly_eur: number | null
          price_yearly_eur: number | null
          tier: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          is_public?: boolean
          key: string
          monthly_credits?: number
          name: string
          price_monthly_eur?: number | null
          price_yearly_eur?: number | null
          tier: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          is_public?: boolean
          key?: string
          monthly_credits?: number
          name?: string
          price_monthly_eur?: number | null
          price_yearly_eur?: number | null
          tier?: number
          updated_at?: string
        }
        Relationships: []
      }
      platform_owner_initialization: {
        Row: {
          audit_id: number
          initialized_at: string
          initialized_by: string
          owner_id: string
          request_id: string
          singleton: boolean
        }
        ComputedFields: never
        Insert: {
          audit_id: number
          initialized_at?: string
          initialized_by: string
          owner_id: string
          request_id: string
          singleton?: boolean
        }
        Update: {
          audit_id?: number
          initialized_at?: string
          initialized_by?: string
          owner_id?: string
          request_id?: string
          singleton?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "platform_owner_initialization_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "platform_owner_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_owner_requests: {
        Row: {
          completed_at: string | null
          email: string
          expires_at: string
          id: string
          requested_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          email: string
          expires_at?: string
          id?: string
          requested_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          email?: string
          expires_at?: string
          id?: string
          requested_at?: string
          user_id?: string
        }
        Relationships: []
      }
      platform_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["platform_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["platform_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["platform_role"]
          user_id?: string
        }
        Relationships: []
      }
      policies: {
        Row: {
          capability_key: string
          mode: string
          org_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capability_key: string
          mode: string
          org_id: string
          updated_at?: string
        }
        Update: {
          capability_key?: string
          mode?: string
          org_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "policies_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          locale: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          locale?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          locale?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          category: string
          created_at: string
          created_by: string
          description: string
          end_date: string | null
          goal_id: string | null
          id: string
          objective: string
          org_id: string
          owner_id: string | null
          priority: string
          source_message_id: string | null
          start_date: string | null
          status: string
          title: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by?: string
          description?: string
          end_date?: string | null
          goal_id?: string | null
          id?: string
          objective?: string
          org_id: string
          owner_id?: string | null
          priority?: string
          source_message_id?: string | null
          start_date?: string | null
          status?: string
          title: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string
          description?: string
          end_date?: string | null
          goal_id?: string | null
          id?: string
          objective?: string
          org_id?: string
          owner_id?: string | null
          priority?: string
          source_message_id?: string | null
          start_date?: string | null
          status?: string
          title?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_goal_fk"
            columns: ["goal_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "growth_goals"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "projects_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_source_message_id_fkey"
            columns: ["source_message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limit_events: {
        Row: {
          action: string
          created_at: string
          detail: string
          id: number
          org_id: string | null
          user_id: string
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          detail?: string
          id?: never
          org_id?: string | null
          user_id: string
          workspace_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          detail?: string
          id?: never
          org_id?: string | null
          user_id?: string
          workspace_id?: string | null
        }
        Relationships: []
      }
      rate_limit_policies: {
        Row: {
          action: string
          max_count: number
          scope: string
          window_seconds: number
        }
        ComputedFields: never
        Insert: {
          action: string
          max_count: number
          scope: string
          window_seconds: number
        }
        Update: {
          action?: string
          max_count?: number
          scope?: string
          window_seconds?: number
        }
        Relationships: []
      }
      revenue_events: {
        Row: {
          amount: number
          created_at: string
          created_by: string
          currency: string
          customer_ref: string
          data_class: string
          deal_id: string | null
          id: string
          kind: string
          note: string
          occurred_at: string
          org_id: string
          relates_to: string | null
          request_key: string
          source: string
          source_ref: string
          unit_id: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string
          currency: string
          customer_ref?: string
          data_class: string
          deal_id?: string | null
          id?: string
          kind: string
          note?: string
          occurred_at: string
          org_id: string
          relates_to?: string | null
          request_key: string
          source: string
          source_ref?: string
          unit_id?: string | null
          workspace_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string
          currency?: string
          customer_ref?: string
          data_class?: string
          deal_id?: string | null
          id?: string
          kind?: string
          note?: string
          occurred_at?: string
          org_id?: string
          relates_to?: string | null
          request_key?: string
          source?: string
          source_ref?: string
          unit_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "revenue_events_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revenue_events_relates_to_org_id_workspace_id_fkey"
            columns: ["relates_to", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "revenue_events"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "revenue_events_unit_id_org_id_workspace_id_fkey"
            columns: ["unit_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "business_units"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "revenue_events_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_audits: {
        Row: {
          created_at: string
          created_by: string
          findings: NonNullable<Json>
          id: string
          org_id: string
          page_count: number
          pages: NonNullable<Json>
          robots: NonNullable<Json>
          site_url: string
          sitemap: NonNullable<Json>
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          findings?: NonNullable<Json>
          id?: string
          org_id: string
          page_count?: number
          pages?: NonNullable<Json>
          robots?: NonNullable<Json>
          site_url: string
          sitemap?: NonNullable<Json>
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          findings?: NonNullable<Json>
          id?: string
          org_id?: string
          page_count?: number
          pages?: NonNullable<Json>
          robots?: NonNullable<Json>
          site_url?: string
          sitemap?: NonNullable<Json>
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_audits_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_audits_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      simulated_provider_records: {
        Row: {
          action_type: string
          connection_id: string
          created_at: string
          external_ref: string
          id: string
          org_id: string
          payload: NonNullable<Json>
          request_key: string
          state: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          action_type: string
          connection_id: string
          created_at?: string
          external_ref: string
          id?: string
          org_id: string
          payload?: NonNullable<Json>
          request_key: string
          state: string
          workspace_id: string
        }
        Update: {
          action_type?: string
          connection_id?: string
          created_at?: string
          external_ref?: string
          id?: string
          org_id?: string
          payload?: NonNullable<Json>
          request_key?: string
          state?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "simulated_provider_records_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connector_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "simulated_provider_records_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "simulated_provider_records_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      single_ai_requests: {
        Row: {
          conversation_id: string | null
          created_at: string
          credits: number | null
          finished_at: string | null
          id: string
          input: NonNullable<Json>
          kind: string
          message_id: string | null
          org_id: string
          proposals_saved: boolean
          reply: string | null
          request_key: string
          run_id: string
          status: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id?: string | null
          created_at?: string
          credits?: number | null
          finished_at?: string | null
          id?: string
          input: NonNullable<Json>
          kind: string
          message_id?: string | null
          org_id: string
          proposals_saved?: boolean
          reply?: string | null
          request_key: string
          run_id: string
          status?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          conversation_id?: string | null
          created_at?: string
          credits?: number | null
          finished_at?: string | null
          id?: string
          input?: NonNullable<Json>
          kind?: string
          message_id?: string | null
          org_id?: string
          proposals_saved?: boolean
          reply?: string | null
          request_key?: string
          run_id?: string
          status?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "single_ai_requests_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "single_ai_requests_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "single_ai_requests_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "single_ai_requests_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: true
            referencedRelation: "agent_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "single_ai_requests_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_allocations: {
        Row: {
          enabled: boolean
          monthly_credit_cap: number | null
          org_id: string
          priority: number
          specialist_key: string
          updated_at: string
          updated_by: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          monthly_credit_cap?: number | null
          org_id: string
          priority?: number
          specialist_key: string
          updated_at?: string
          updated_by?: string
          workspace_id: string
        }
        Update: {
          enabled?: boolean
          monthly_credit_cap?: number | null
          org_id?: string
          priority?: number
          specialist_key?: string
          updated_at?: string
          updated_by?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_allocations_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_allocations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          billing_cycle: string
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          current_period_start: string
          org_id: string
          payment_environment: string | null
          plan_key: string
          provider: string
          provider_event_at: string | null
          provider_ref: string | null
          status: string
          stripe_customer_id: string | null
          trial_ends_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          billing_cycle?: string
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string
          org_id: string
          payment_environment?: string | null
          plan_key: string
          provider?: string
          provider_event_at?: string | null
          provider_ref?: string | null
          status?: string
          stripe_customer_id?: string | null
          trial_ends_at?: string | null
          updated_at?: string
        }
        Update: {
          billing_cycle?: string
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string
          org_id?: string
          payment_environment?: string | null
          plan_key?: string
          provider?: string
          provider_event_at?: string | null
          provider_ref?: string | null
          status?: string
          stripe_customer_id?: string | null
          trial_ends_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_plan_key_fkey"
            columns: ["plan_key"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["key"]
          },
        ]
      }
      task_execution_profiles: {
        Row: {
          assigned_at: string
          assigned_by: string
          org_id: string
          requires_approval: boolean
          specialist_key: string
          task_id: string
          task_type: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by: string
          org_id: string
          requires_approval?: boolean
          specialist_key: string
          task_id: string
          task_type: string
          workspace_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string
          org_id?: string
          requires_approval?: boolean
          specialist_key?: string
          task_id?: string
          task_type?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_execution_profiles_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_execution_profiles_task_id_org_id_workspace_id_fkey"
            columns: ["task_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "task_execution_profiles_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      task_runs: {
        Row: {
          agent_run_id: string | null
          attempt: number
          created_at: string
          credits_charged: number | null
          cycle_id: string | null
          decided_by: string | null
          decision_note: string | null
          error: string | null
          estimated_credits: number
          finished_at: string | null
          id: string
          lease_until: string | null
          mode: number
          org_id: string
          output: Json | null
          request_key: string
          requested_by: string
          single_request_id: string | null
          specialist_key: string
          started_at: string | null
          status: string
          task_id: string
          task_type: string
          updated_at: string
          workspace_id: string
          task_run_charge: number | null
        }
        ComputedFields: "task_run_charge"
        Insert: {
          agent_run_id?: string | null
          attempt: number
          created_at?: string
          credits_charged?: number | null
          cycle_id?: string | null
          decided_by?: string | null
          decision_note?: string | null
          error?: string | null
          estimated_credits: number
          finished_at?: string | null
          id?: string
          lease_until?: string | null
          mode: number
          org_id: string
          output?: Json | null
          request_key: string
          requested_by: string
          single_request_id?: string | null
          specialist_key: string
          started_at?: string | null
          status: string
          task_id: string
          task_type: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          agent_run_id?: string | null
          attempt?: number
          created_at?: string
          credits_charged?: number | null
          cycle_id?: string | null
          decided_by?: string | null
          decision_note?: string | null
          error?: string | null
          estimated_credits?: number
          finished_at?: string | null
          id?: string
          lease_until?: string | null
          mode?: number
          org_id?: string
          output?: Json | null
          request_key?: string
          requested_by?: string
          single_request_id?: string | null
          specialist_key?: string
          started_at?: string | null
          status?: string
          task_id?: string
          task_type?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_runs_agent_run_id_fkey"
            columns: ["agent_run_id"]
            isOneToOne: false
            referencedRelation: "agent_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_runs_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_runs_single_request_id_fkey"
            columns: ["single_request_id"]
            isOneToOne: false
            referencedRelation: "single_ai_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_runs_task_id_org_id_workspace_id_fkey"
            columns: ["task_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "task_runs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          agent_key: string | null
          campaign_id: string | null
          created_at: string
          created_by: string
          description: string
          due_date: string | null
          id: string
          labels: string[]
          org_id: string
          owner_id: string | null
          parent_task_id: string | null
          priority: string
          project_id: string | null
          recurrence: string
          recurrence_source_id: string | null
          source_message_id: string | null
          start_date: string | null
          status: string
          title: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          agent_key?: string | null
          campaign_id?: string | null
          created_at?: string
          created_by?: string
          description?: string
          due_date?: string | null
          id?: string
          labels?: string[]
          org_id: string
          owner_id?: string | null
          parent_task_id?: string | null
          priority?: string
          project_id?: string | null
          recurrence?: string
          recurrence_source_id?: string | null
          source_message_id?: string | null
          start_date?: string | null
          status?: string
          title: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          agent_key?: string | null
          campaign_id?: string | null
          created_at?: string
          created_by?: string
          description?: string
          due_date?: string | null
          id?: string
          labels?: string[]
          org_id?: string
          owner_id?: string | null
          parent_task_id?: string | null
          priority?: string
          project_id?: string | null
          recurrence?: string
          recurrence_source_id?: string | null
          source_message_id?: string | null
          start_date?: string | null
          status?: string
          title?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_campaign_id_org_id_workspace_id_fkey"
            columns: ["campaign_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "tasks_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_parent_task_id_org_id_workspace_id_fkey"
            columns: ["parent_task_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "tasks_project_id_org_id_workspace_id_fkey"
            columns: ["project_id", "org_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "org_id", "workspace_id"]
          },
          {
            foreignKeyName: "tasks_recurrence_source_id_fkey"
            columns: ["recurrence_source_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_source_message_id_fkey"
            columns: ["source_message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_extensions: {
        Row: {
          config: NonNullable<Json>
          enabled: boolean
          extension_key: string
          org_id: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          enabled?: boolean
          extension_key: string
          org_id: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          config?: NonNullable<Json>
          enabled?: boolean
          extension_key?: string
          org_id?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_extensions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_extensions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_members: {
        Row: {
          created_at: string
          role: Database["public"]["Enums"]["org_role"]
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role: Database["public"]["Enums"]["org_role"]
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          role?: Database["public"]["Enums"]["org_role"]
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_members_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          created_at: string
          id: string
          kind: string
          name: string
          org_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind?: string
          name: string
          org_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          name?: string
          org_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspaces_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      writing_profiles: {
        Row: {
          audience: string
          channels: string[]
          created_at: string
          created_by: string
          examples: string
          examples_authorized: boolean
          id: string
          name: string
          org_id: string
          style: string
          tone: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          channels?: string[]
          created_at?: string
          created_by?: string
          examples?: string
          examples_authorized?: boolean
          id?: string
          name: string
          org_id: string
          style?: string
          tone?: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          audience?: string
          channels?: string[]
          created_at?: string
          created_by?: string
          examples?: string
          examples_authorized?: boolean
          id?: string
          name?: string
          org_id?: string
          style?: string
          tone?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "writing_profiles_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "writing_profiles_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_invitation: { Args: { _token: string }; Returns: string }
      accept_unknown_ai_outcome_verified: {
        Args: { _proof: string; _run: string }
        Returns: number
      }
      admin_grant_credits: {
        Args: { _amount: number; _note: string; _org: string }
        Returns: undefined
      }
      advance_experiment: {
        Args: { _action: string; _data: Json; _experiment: string }
        Returns: Json
      }
      advance_optimization_proposal: {
        Args: { _action: string; _data: Json; _proposal: string }
        Returns: Json
      }
      apply_stripe_subscription: {
        Args: {
          _cancel_at_end: boolean
          _customer: string
          _cycle: string
          _env: string
          _event_at: string
          _event_id: string
          _event_type: string
          _org: string
          _period_end: string
          _period_start: string
          _plan: string
          _status: string
          _subscription: string
          _trial_end: string
        }
        Returns: string
      }
      approve_growth_plan: { Args: { _plan: string }; Returns: Json }
      assign_task_specialist: {
        Args: {
          _requires_approval?: boolean
          _specialist: string
          _task: string
          _type: string
        }
        Returns: Json
      }
      begin_connector_import_verified: {
        Args: {
          _connector: string
          _months: number
          _proof: string
          _request: string
          _workspace: string
        }
        Returns: Json
      }
      begin_coordinated_analysis: {
        Args: {
          _input: Json
          _org: string
          _request: string
          _workspace: string
        }
        Returns: Json
      }
      begin_coordinated_analysis_verified: {
        Args: {
          _input: Json
          _org: string
          _proof: string
          _request: string
          _workspace: string
        }
        Returns: Json
      }
      begin_external_action_verified: {
        Args: { _action: string; _key: string; _proof: string }
        Returns: Json
      }
      begin_single_ai_request_verified: {
        Args: {
          _input: Json
          _kind: string
          _org: string
          _proof: string
          _request: string
          _workspace: string
        }
        Returns: Json
      }
      cancel_external_action: { Args: { _action: string }; Returns: Json }
      checkpoint_coordinated_analysis: {
        Args: { _id: string; _step: number; _text: string }
        Returns: undefined
      }
      checkpoint_coordinated_analysis_verified: {
        Args: { _id: string; _proof: string; _step: number; _text: string }
        Returns: undefined
      }
      claim_ai_dispatch_verified: {
        Args: { _proof: string; _run: string }
        Returns: string
      }
      close_single_ai_request_verified: {
        Args: { _id: string; _proof: string }
        Returns: string
      }
      complete_platform_owner_initialization: {
        Args: {
          _confirm_email: string
          _confirm_user: string
          _request: string
        }
        Returns: Json
      }
      configure_lead_form: { Args: { _input: Json }; Returns: string }
      confirm_business_profile: {
        Args: { _facts: Json; _profile: Json; _workspace: string }
        Returns: undefined
      }
      connect_simulated_integration: {
        Args: {
          _levels: string[]
          _provider: string
          _scenario: string
          _workspace: string
        }
        Returns: Json
      }
      connector_required_scopes: {
        Args: { _connector: string }
        Returns: string[]
      }
      consume_credits: {
        Args: { _amount: number; _org: string; _ref: string }
        Returns: number
      }
      consume_rate_limit: {
        Args: { _action: string; _workspace: string }
        Returns: Json
      }
      control_task_run: {
        Args: { _action: string; _run: string }
        Returns: Json
      }
      convert_execution_plan: {
        Args: {
          _goal?: string
          _kind: string
          _plan: Json
          _request: string
          _source: string
          _workspace: string
        }
        Returns: Json
      }
      create_business_unit: {
        Args: {
          _kind: string
          _name: string
          _parent: string
          _workspace: string
        }
        Returns: Json
      }
      create_external_action: {
        Args: {
          _connection: string
          _cost: number
          _currency: string
          _description: string
          _payload: Json
          _request: string
          _specialist: string
          _task: string
          _title: string
          _type: string
          _workspace: string
        }
        Returns: Json
      }
      create_growth_initiative_work: {
        Args: { _initiative: string }
        Returns: Json
      }
      create_growth_plan_draft: { Args: { _strategy: string }; Returns: Json }
      create_growth_strategy_project: {
        Args: { _selected: Json; _strategy: string }
        Returns: Json
      }
      create_invitation: {
        Args: {
          _email: string
          _org: string
          _role: Database["public"]["Enums"]["org_role"]
        }
        Returns: string
      }
      create_optimization_proposal: {
        Args: { _p: Json; _request: string; _workspace: string }
        Returns: Json
      }
      create_organization: {
        Args: { _name: string; _workspace_name: string }
        Returns: string
      }
      create_workspace: {
        Args: { _name: string; _org: string }
        Returns: string
      }
      credit_balance: { Args: { _org: string }; Returns: number }
      decide_approval: {
        Args: { _approve: boolean; _id: string; _note: string }
        Returns: Database["public"]["Enums"]["approval_status"]
      }
      decide_content_version: {
        Args: { _decision: string; _note?: string; _version: string }
        Returns: string
      }
      decide_external_action: {
        Args: { _action: string; _approve: boolean; _note: string }
        Returns: Json
      }
      decide_growth_plan: {
        Args: { _decision: string; _note?: string; _plan: string }
        Returns: Json
      }
      decide_task_run: {
        Args: { _decision: string; _note?: string; _run: string }
        Returns: Json
      }
      define_metric: {
        Args: {
          _currency: string
          _direction: string
          _goal: string
          _initiative: string
          _key: string
          _label: string
          _unit: string
          _workspace: string
        }
        Returns: Json
      }
      disconnect_connector_verified: {
        Args: { _connector: string; _proof: string; _workspace: string }
        Returns: undefined
      }
      document_capacity: { Args: { _org: string }; Returns: Json }
      document_file_unrecorded: { Args: { _name: string }; Returns: boolean }
      document_path_access: {
        Args: { _min: Database["public"]["Enums"]["org_role"]; _path: string }
        Returns: boolean
      }
      document_upload_allowed: { Args: { _path: string }; Returns: boolean }
      ensure_monthly_credit_grant: { Args: { _org: string }; Returns: number }
      execution_cycle_due: { Args: { _workspace: string }; Returns: Json }
      execution_user_allowed: {
        Args: { _user: string; _workspace: string }
        Returns: boolean
      }
      execution_window_open: {
        Args: {
          _at?: string
          _s: Omit<
            Database["public"]["Tables"]["execution_settings"]["Row"],
            Database["public"]["Tables"]["execution_settings"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      execution_workspace_members: {
        Args: { _workspace: string }
        Returns: {
          display_name: string
          user_id: string
        }[]
      }
      external_action_blocker: { Args: { _action: string }; Returns: string }
      external_action_gate: {
        Args: {
          _a: Omit<
            Database["public"]["Tables"]["external_actions"]["Row"],
            Database["public"]["Tables"]["external_actions"]["ComputedFields"]
          >
        }
        Returns: string
      }
      external_action_spec: { Args: { _type: string }; Returns: Json }
      fail_coordinated_analysis: {
        Args: { _error: string; _id: string }
        Returns: undefined
      }
      fail_coordinated_analysis_verified: {
        Args: { _error: string; _id: string; _proof: string }
        Returns: undefined
      }
      finish_connector_import_verified: {
        Args: {
          _corrected: number
          _created: number
          _error: string
          _proof: string
          _run: string
          _skipped: number
          _status: string
          _unchanged: number
        }
        Returns: undefined
      }
      finish_coordinated_analysis: {
        Args: { _id: string; _reply: string }
        Returns: Json
      }
      finish_coordinated_analysis_verified: {
        Args: { _id: string; _proof: string; _reply: string }
        Returns: Json
      }
      finish_execution_cycle: { Args: { _cycle: string }; Returns: Json }
      finish_external_action_verified: {
        Args: {
          _action: string
          _error: string
          _health: string
          _key: string
          _outcome: string
          _proof: string
          _ref: string
        }
        Returns: Json
      }
      finish_growth_request_verified: {
        Args: { _id: string; _proof: string; _proposals: Json; _reply: string }
        Returns: Json
      }
      finish_single_ai_request_verified: {
        Args: { _id: string; _proof: string; _reply: string }
        Returns: Json
      }
      finish_task_run_verified: {
        Args: { _error: string; _output: Json; _proof: string; _run: string }
        Returns: Json
      }
      has_org_role: {
        Args: { _min: Database["public"]["Enums"]["org_role"]; _org: string }
        Returns: boolean
      }
      has_platform_role: {
        Args: { _role: Database["public"]["Enums"]["platform_role"] }
        Returns: boolean
      }
      has_workspace_role: {
        Args: {
          _min?: Database["public"]["Enums"]["org_role"]
          _workspace: string
        }
        Returns: boolean
      }
      import_measurement_verified: {
        Args: {
          _connector: string
          _metric: string
          _period_end: string
          _period_start: string
          _proof: string
          _request: string
          _source_ref: string
          _value: number
        }
        Returns: Json
      }
      import_official_rates_verified: {
        Args: { _date: string; _org: string; _proof: string; _rates: Json }
        Returns: number
      }
      import_revenue_event_verified: {
        Args: {
          _amount: number
          _connector: string
          _currency: string
          _customer_ref: string
          _kind: string
          _occurred: string
          _proof: string
          _relates_ref: string
          _request: string
          _source_ref: string
          _workspace: string
        }
        Returns: Json
      }
      import_touchpoint_verified: {
        Args: {
          _campaign: string
          _channel: string
          _connector: string
          _evidence: string
          _initiative: string
          _proof: string
          _request: string
          _sale: string
          _source_ref: string
          _touched: string
        }
        Returns: Json
      }
      integration_provider: { Args: { _key: string }; Returns: Json }
      is_org_member: { Args: { _org: string }; Returns: boolean }
      is_platform_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      link_task_run_request_verified: {
        Args: { _proof: string; _request: string; _run: string }
        Returns: undefined
      }
      log_audit: {
        Args: {
          _action: string
          _metadata?: Json
          _org: string
          _target_id: string
          _target_type: string
        }
        Returns: undefined
      }
      log_external_action: {
        Args: {
          _a: Omit<
            Database["public"]["Tables"]["external_actions"]["Row"],
            Database["public"]["Tables"]["external_actions"]["ComputedFields"]
          >
          _action: string
          _extra?: Json
        }
        Returns: undefined
      }
      log_integration_audit: {
        Args: { _action: string; _meta: Json; _org: string; _target: string }
        Returns: undefined
      }
      log_task_run_event: {
        Args: {
          _action: string
          _extra?: Json
          _r: Omit<
            Database["public"]["Tables"]["task_runs"]["Row"],
            Database["public"]["Tables"]["task_runs"]["ComputedFields"]
          >
        }
        Returns: undefined
      }
      mark_stalled_external_action: { Args: { _action: string }; Returns: Json }
      open_lead_session: { Args: { _key: string }; Returns: string }
      org_entitlement: {
        Args: { _feature: string; _org: string }
        Returns: number
      }
      org_plan_active: { Args: { _org: string }; Returns: boolean }
      plan_execution_cycle: {
        Args: {
          _estimate?: number
          _request: string
          _trigger: string
          _workspace: string
        }
        Returns: Json
      }
      prepare_lead_followup: {
        Args: { _due?: string; _submission: string; _title: string }
        Returns: string
      }
      propose_experiment: {
        Args: { _p: Json; _request: string; _workspace: string }
        Returns: Json
      }
      public_lead_form: { Args: { _key: string }; Returns: Json }
      qualify_lead: {
        Args: { _decision: string; _note: string; _submission: string }
        Returns: string
      }
      queue_task_run: {
        Args: { _estimate: number; _request: string; _task: string }
        Returns: Json
      }
      read_connector_credential_verified: {
        Args: { _connector: string; _proof: string; _workspace: string }
        Returns: Json
      }
      reconcile_ai_receipt_verified: {
        Args: { _proof: string; _run: string }
        Returns: number
      }
      reconcile_task_runs: { Args: { _workspace: string }; Returns: number }
      record_ai_delivery_verified: {
        Args: {
          _actual: number
          _cost: number
          _input_tokens: number
          _key: string
          _model: string
          _output_tokens: number
          _proof: string
          _provider: string
          _provider_request_id: string
          _run: string
          _text: string
        }
        Returns: undefined
      }
      record_ai_outcome_verified: {
        Args: {
          _ids: Json
          _key: string
          _not_started: boolean
          _proof: string
          _run: string
        }
        Returns: undefined
      }
      record_exchange_rate: {
        Args: {
          _base: string
          _date: string
          _org: string
          _quote: string
          _rate: number
          _source: string
        }
        Returns: string
      }
      record_external_verification_verified: {
        Args: {
          _action: string
          _evidence: Json
          _found: boolean
          _proof: string
          _ref: string
          _status: string
        }
        Returns: Json
      }
      record_failed_attempt: {
        Args: { _action: string; _workspace: string }
        Returns: undefined
      }
      record_measurement: {
        Args: {
          _corrects: string
          _kind: string
          _metric: string
          _note: string
          _period_end: string
          _period_start: string
          _request: string
          _source_ref: string
          _value: number
        }
        Returns: Json
      }
      record_revenue_event: {
        Args: {
          _amount: number
          _class: string
          _currency: string
          _customer_ref: string
          _deal: string
          _kind: string
          _note: string
          _occurred: string
          _relates: string
          _request: string
          _source_ref: string
          _unit: string
          _workspace: string
        }
        Returns: Json
      }
      record_touchpoint: {
        Args: {
          _campaign: string
          _channel: string
          _initiative: string
          _request: string
          _sale: string
          _touched: string
        }
        Returns: Json
      }
      recover_coordinated_analysis_verified: {
        Args: { _close: boolean; _id: string; _proof: string }
        Returns: Json
      }
      refund_ai_credits: { Args: { _run: string }; Returns: number }
      refund_ai_credits_verified: {
        Args: { _proof: string; _run: string }
        Returns: number
      }
      repeat_execution_task: { Args: { _task: string }; Returns: string }
      report_connector_health_verified: {
        Args: {
          _connector: string
          _error: string
          _proof: string
          _status: string
          _workspace: string
        }
        Returns: undefined
      }
      request_platform_owner_initialization: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      reserve_ai_credits: {
        Args: { _amount: number; _run: string }
        Returns: number
      }
      retract_touchpoint: { Args: { _touchpoint: string }; Returns: Json }
      revenue_event_insert: {
        Args: {
          _amount: number
          _class: string
          _currency: string
          _customer_ref: string
          _deal: string
          _kind: string
          _note: string
          _occurred: string
          _relates: string
          _request: string
          _source: string
          _source_ref: string
          _unit: string
          _workspace: string
        }
        Returns: Json
      }
      revoke_simulated_integration: {
        Args: { _connection: string }
        Returns: undefined
      }
      rl_take: {
        Args: {
          _action: string
          _org: string
          _user: string
          _workspace: string
        }
        Returns: Json
      }
      rl_wait: {
        Args: {
          _action: string
          _id: string
          _max: number
          _scope: string
          _window: number
        }
        Returns: number
      }
      role_rank: {
        Args: { _r: Database["public"]["Enums"]["org_role"] }
        Returns: number
      }
      save_content_version: {
        Args: { _asset: string; _note?: string; _restore_from?: string }
        Returns: string
      }
      set_business_currency: {
        Args: { _currency: string; _workspace: string }
        Returns: string
      }
      set_execution_governance: {
        Args: { _g: Json; _workspace: string }
        Returns: Json
      }
      set_execution_paused: {
        Args: { _paused: boolean; _reason?: string; _workspace: string }
        Returns: Json
      }
      set_execution_settings: {
        Args: {
          _max_per_run: number
          _mode: number
          _monthly_cap: number
          _workspace: string
        }
        Returns: Json
      }
      set_integration_levels: {
        Args: { _connection: string; _levels: string[] }
        Returns: Json
      }
      set_simulated_integration_health: {
        Args: { _connection: string; _status: string }
        Returns: undefined
      }
      set_specialist_allocation: {
        Args: {
          _cap: number
          _enabled: boolean
          _priority: number
          _specialist: string
          _workspace: string
        }
        Returns: Json
      }
      set_workspace_member: {
        Args: {
          _role?: Database["public"]["Enums"]["org_role"]
          _user: string
          _workspace: string
        }
        Returns: undefined
      }
      settle_ai_credits: {
        Args: {
          _actual: number
          _cost_estimate_eur: number
          _input_tokens: number
          _model: string
          _output_tokens: number
          _provider: string
          _run: string
        }
        Returns: number
      }
      settle_ai_credits_verified: {
        Args: {
          _actual: number
          _cost_estimate_eur: number
          _input_tokens: number
          _model: string
          _output_tokens: number
          _proof: string
          _provider: string
          _run: string
        }
        Returns: number
      }
      shares_org_with: { Args: { _user: string }; Returns: boolean }
      sim_provider_lookup_verified: {
        Args: { _connection: string; _key: string; _proof: string }
        Returns: Json
      }
      sim_provider_write_verified: {
        Args: {
          _connection: string
          _key: string
          _payload: Json
          _proof: string
          _state: string
          _type: string
        }
        Returns: Json
      }
      specialist_credits_since: {
        Args: { _since: string; _specialist: string; _workspace: string }
        Returns: number
      }
      specialist_external_actions: {
        Args: { _specialist: string }
        Returns: string[]
      }
      start_task_run_verified: {
        Args: { _proof: string; _run: string }
        Returns: Json
      }
      store_connector_credential_verified: {
        Args: {
          _account_label: string
          _config: Json
          _connector: string
          _expires: string
          _proof: string
          _scopes: string[]
          _secret: string
          _workspace: string
        }
        Returns: Json
      }
      submit_external_action: { Args: { _action: string }; Returns: Json }
      submit_public_lead: { Args: { _input: Json }; Returns: boolean }
      task_execution_settings: {
        Args: { _workspace: string }
        Returns: {
          allowed_specialists: string[]
          daily_credit_cap: number | null
          max_attempts: number
          max_credits_per_run: number
          max_parallel: number
          mode: number
          monthly_credit_cap: number
          org_id: string
          pause_reason: string | null
          paused: boolean
          paused_at: string | null
          paused_by: string | null
          schedule: string
          schedule_hour: number
          timezone: string
          updated_at: string
          updated_by: string | null
          window_end: number | null
          window_start: number | null
          workspace_id: string
        }
        SetofOptions: {
          from: "*"
          to: "execution_settings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      task_open_dependencies: { Args: { _task: string }; Returns: number }
      task_priority_score: { Args: { _task: string }; Returns: number }
      task_run_ai_state: { Args: { _request: string }; Returns: string }
      task_run_charge: {
        Args: {
          _r: Omit<
            Database["public"]["Tables"]["task_runs"]["Row"],
            Database["public"]["Tables"]["task_runs"]["ComputedFields"]
          >
        }
        Returns: number
      }
      task_run_credits_since: {
        Args: { _since: string; _workspace: string }
        Returns: number
      }
      task_run_gate: {
        Args: { _autonomous?: boolean; _estimate: number; _task: string }
        Returns: string
      }
      task_run_gate_message: { Args: { _code: string }; Returns: string }
      touchpoint_insert: {
        Args: {
          _campaign: string
          _channel: string
          _evidence: string
          _initiative: string
          _request: string
          _sale: string
          _source: string
          _source_ref: string
          _touched: string
        }
        Returns: Json
      }
      update_growth_initiative_operations: {
        Args: { _initiative: string; _patch: Json }
        Returns: Json
      }
      update_metric_definition: {
        Args: { _metric: string; _patch: Json }
        Returns: Json
      }
      verify_ai_accounting: { Args: { _proof: string }; Returns: undefined }
      ws_org: { Args: { _ws: string }; Returns: string }
    }
    Enums: {
      approval_status:
        | "pending"
        | "approved"
        | "rejected"
        | "executed"
        | "failed"
        | "expired"
      fact_source:
        | "user"
        | "document"
        | "website"
        | "ai_assumption"
        | "external"
      org_role: "owner" | "admin" | "editor" | "member" | "viewer"
      platform_role: "platform_owner" | "support" | "finance"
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
      approval_status: [
        "pending",
        "approved",
        "rejected",
        "executed",
        "failed",
        "expired",
      ],
      fact_source: ["user", "document", "website", "ai_assumption", "external"],
      org_role: ["owner", "admin", "editor", "member", "viewer"],
      platform_role: ["platform_owner", "support", "finance"],
    },
  },
} as const
