// Supabase database types.
// These mirror the SQL schema in supabase/migrations/0001_init.sql.
// In production, regenerate with: `supabase gen types typescript --local`

export type PlanId = "free" | "pro" | "business" | "enterprise";
export type BillingCycle = "monthly" | "annual";
export type SubscriptionStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "canceled"
  | "incomplete";
export type PaymentStatus = "succeeded" | "pending" | "failed" | "refunded";
export type InvoiceStatus = "paid" | "open" | "void" | "uncollectible";
export type UserRole = "owner" | "admin" | "member" | "viewer" | "billing";
export type AuditAction =
  | "login"
  | "logout"
  | "create"
  | "update"
  | "delete"
  | "invite"
  | "role_change"
  | "plan_change"
  | "export";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          bio: string | null;
          location: string | null;
          company: string | null;
          website: string | null;
          role: UserRole;
          preferences: Record<string, unknown> | null;
          email_verified: boolean;
          two_factor_enabled: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          location?: string | null;
          company?: string | null;
          website?: string | null;
          role?: UserRole;
          preferences?: Record<string, unknown> | null;
          email_verified?: boolean;
          two_factor_enabled?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      organizations: {
        Row: {
          id: string;
          name: string;
          slug: string;
          owner_id: string;
          plan: PlanId;
          stripe_customer_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          owner_id: string;
          plan?: PlanId;
          stripe_customer_id?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["organizations"]["Insert"]>;
      };
      teams: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          slug: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          name: string;
          slug: string;
          description?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["teams"]["Insert"]>;
      };
      team_members: {
        Row: {
          id: string;
          team_id: string;
          user_id: string;
          role: UserRole;
          status: string;
          joined_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          user_id: string;
          role?: UserRole;
          status?: string;
        };
        Update: Partial<Database["public"]["Tables"]["team_members"]["Insert"]>;
      };
      projects: {
        Row: {
          id: string;
          team_id: string;
          name: string;
          description: string | null;
          status: string;
          progress: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          name: string;
          description?: string | null;
          status?: string;
          progress?: number;
        };
        Update: Partial<Database["public"]["Tables"]["projects"]["Insert"]>;
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          organization_id: string | null;
          stripe_subscription_id: string | null;
          stripe_customer_id: string | null;
          plan: PlanId;
          status: SubscriptionStatus;
          billing_cycle: BillingCycle;
          amount: number;
          currency: string;
          current_period_start: string;
          current_period_end: string;
          canceled_at: string | null;
          trial_ends_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          organization_id?: string | null;
          stripe_subscription_id?: string | null;
          stripe_customer_id?: string | null;
          plan?: PlanId;
          status?: SubscriptionStatus;
          billing_cycle?: BillingCycle;
          amount?: number;
          currency?: string;
          current_period_start: string;
          current_period_end: string;
          canceled_at?: string | null;
          trial_ends_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["subscriptions"]["Insert"]>;
      };
      payments: {
        Row: {
          id: string;
          subscription_id: string;
          stripe_payment_intent_id: string | null;
          amount: number;
          currency: string;
          status: PaymentStatus;
          method: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          subscription_id: string;
          stripe_payment_intent_id?: string | null;
          amount: number;
          currency?: string;
          status?: PaymentStatus;
          method?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["payments"]["Insert"]>;
      };
      invoices: {
        Row: {
          id: string;
          subscription_id: string;
          stripe_invoice_id: string | null;
          number: string;
          amount: number;
          currency: string;
          status: InvoiceStatus;
          due_date: string;
          paid_at: string | null;
          download_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          subscription_id: string;
          stripe_invoice_id?: string | null;
          number: string;
          amount: number;
          currency?: string;
          status?: InvoiceStatus;
          due_date: string;
          paid_at?: string | null;
          download_url?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["invoices"]["Insert"]>;
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          type: string;
          read: boolean;
          action_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          message: string;
          type?: string;
          read?: boolean;
          action_url?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
      };
      settings: {
        Row: {
          id: string;
          user_id: string;
          key: string;
          value: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          key: string;
          value: string;
        };
        Update: Partial<Database["public"]["Tables"]["settings"]["Insert"]>;
      };
      audit_logs: {
        Row: {
          id: string;
          user_id: string | null;
          action: AuditAction;
          resource: string;
          resource_id: string | null;
          ip_address: string | null;
          metadata: Record<string, unknown> | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          action: AuditAction;
          resource: string;
          resource_id?: string | null;
          ip_address?: string | null;
          metadata?: Record<string, unknown> | null;
        };
        Update: Partial<Database["public"]["Tables"]["audit_logs"]["Insert"]>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      plan_id: PlanId;
      billing_cycle: BillingCycle;
      subscription_status: SubscriptionStatus;
      payment_status: PaymentStatus;
      invoice_status: InvoiceStatus;
      user_role: UserRole;
      audit_action: AuditAction;
    };
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Organization = Database["public"]["Tables"]["organizations"]["Row"];
export type Team = Database["public"]["Tables"]["teams"]["Row"];
export type TeamMember = Database["public"]["Tables"]["team_members"]["Row"];
export type Project = Database["public"]["Tables"]["projects"]["Row"];
export type Subscription = Database["public"]["Tables"]["subscriptions"]["Row"];
export type Payment = Database["public"]["Tables"]["payments"]["Row"];
export type Invoice = Database["public"]["Tables"]["invoices"]["Row"];
export type Notification = Database["public"]["Tables"]["notifications"]["Row"];
export type AuditLog = Database["public"]["Tables"]["audit_logs"]["Row"];
