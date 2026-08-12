export type PlanTier = "free" | "pro" | "business" | "enterprise";

export type BillingCycle = "monthly" | "annual";

export type SubscriptionStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "canceled"
  | "incomplete"
  | "expired";

export type UserRole = "owner" | "admin" | "member" | "viewer" | "billing";

export type AccountType = "personal" | "team" | "company";

export type UserStatus = "active" | "suspended" | "pending" | "deleted";

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  status: UserStatus;
  plan: PlanTier;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  bio?: string;
  location?: string;
  company?: string;
  website?: string;
}

export interface Account {
  id: string;
  userId: string;
  type: AccountType;
  name: string;
  slug: string;
  plan: PlanTier;
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  id: string;
  userId: string;
  token: string;
  ipAddress: string;
  userAgent: string;
  expiresAt: string;
  createdAt: string;
  lastActiveAt: string;
  current?: boolean;
}

export interface Subscription {
  id: string;
  accountId: string;
  plan: PlanTier;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  amount: number;
  currency: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  canceledAt?: string;
  trialEndsAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  subscriptionId: string;
  accountId: string;
  amount: number;
  currency: string;
  status: "succeeded" | "pending" | "failed" | "refunded";
  method: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  number: string;
  accountId: string;
  paymentId: string;
  amount: number;
  currency: string;
  status: "paid" | "open" | "void" | "uncollectible";
  dueDate: string;
  paidAt?: string;
  downloadUrl: string;
  createdAt: string;
}

export interface Team {
  id: string;
  name: string;
  slug: string;
  description?: string;
  ownerId: string;
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  status: "active" | "invited" | "suspended";
  joinedAt: string;
}

export interface Project {
  id: string;
  teamId: string;
  name: string;
  description?: string;
  status: "active" | "archived" | "on_hold";
  progress: number;
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

export interface Settings {
  id: string;
  userId: string;
  theme: "dark" | "light" | "system";
  language: string;
  timezone: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  weeklyReport: boolean;
  marketingEmails: boolean;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  ipAddress: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface Plan {
  id: PlanTier;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  features: string[];
  limits: {
    projects: number;
    teamMembers: number;
    storage: string;
    apiCalls: string;
  };
  popular?: boolean;
  highlight?: boolean;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: string | number;
}

export interface NavItem {
  title: string;
  href: string;
  icon?: string;
  badge?: string;
  children?: NavItem[];
}
