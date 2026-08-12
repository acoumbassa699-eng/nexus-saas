// SaaS entitlements & permissions system.
// Defines feature gates per plan and provides server-side enforcement.
// Permissions are ALWAYS checked server-side — client UI only reflects state.

import type { PlanId } from "@/types/database";

export type Feature =
  | "projects"
  | "teamMembers"
  | "storage"
  | "apiCalls"
  | "analytics"
  | "auditLogs"
  | "sso"
  | "export"
  | "prioritySupport"
  | "dedicatedSupport"
  | "customIntegrations"
  | "automation"
  | "aiWorkflowGenerator";

export interface PlanLimits {
  projects: number; // Infinity for unlimited
  teamMembers: number;
  storageGb: number; // 0 = unlimited
  apiCallsPerMonth: number; // 0 = unlimited
  /** Max active automation workflows per user. Infinity = unlimited. */
  automationWorkflows: number;
  /** Max automation executions per user per month. 0 = unlimited. */
  automationExecutionsPerMonth: number;
}

export interface PlanPermissions {
  plan: PlanId;
  analytics: "basic" | "advanced";
  auditLogs: boolean;
  sso: boolean;
  export: boolean;
  support: "community" | "priority" | "dedicated";
  customIntegrations: boolean;
  limits: PlanLimits;
}

const PLAN_ORDER: PlanId[] = ["free", "pro", "business", "enterprise"];

export const planPermissions: Record<PlanId, PlanPermissions> = {
  free: {
    plan: "free",
    analytics: "basic",
    auditLogs: false,
    sso: false,
    export: false,
    support: "community",
    customIntegrations: false,
    limits: {
      projects: 3,
      teamMembers: 2,
      storageGb: 1,
      apiCallsPerMonth: 1000,
      automationWorkflows: 5,
      automationExecutionsPerMonth: 100,
    },
  },
  pro: {
    plan: "pro",
    analytics: "advanced",
    auditLogs: false,
    sso: false,
    export: true,
    support: "priority",
    customIntegrations: false,
    limits: {
      projects: Infinity,
      teamMembers: 10,
      storageGb: 50,
      apiCallsPerMonth: 50000,
      automationWorkflows: 50,
      automationExecutionsPerMonth: 5000,
    },
  },
  business: {
    plan: "business",
    analytics: "advanced",
    auditLogs: true,
    sso: true,
    export: true,
    support: "priority",
    customIntegrations: false,
    limits: {
      projects: Infinity,
      teamMembers: Infinity,
      storageGb: 200,
      apiCallsPerMonth: 0, // unlimited
      automationWorkflows: Infinity,
      automationExecutionsPerMonth: 0, // unlimited
    },
  },
  enterprise: {
    plan: "enterprise",
    analytics: "advanced",
    auditLogs: true,
    sso: true,
    export: true,
    support: "dedicated",
    customIntegrations: true,
    limits: {
      projects: Infinity,
      teamMembers: Infinity,
      storageGb: 0, // unlimited
      apiCallsPerMonth: 0, // unlimited
      automationWorkflows: Infinity,
      automationExecutionsPerMonth: 0, // unlimited
    },
  },
};

export function getPermissions(plan: PlanId): PlanPermissions {
  return planPermissions[plan] ?? planPermissions.free;
}

/** Returns true if `plan` is >= `required` tier. */
export function planMeets(plan: PlanId, required: PlanId): boolean {
  return PLAN_ORDER.indexOf(plan) >= PLAN_ORDER.indexOf(required);
}

/** Check a specific feature against the user's plan. */
export function hasFeature(plan: PlanId, feature: Feature): boolean {
  const p = getPermissions(plan);
  switch (feature) {
    case "analytics":
      return p.analytics === "advanced";
    case "auditLogs":
      return p.auditLogs;
    case "sso":
      return p.sso;
    case "export":
      return p.export;
    case "prioritySupport":
      return p.support === "priority" || p.support === "dedicated";
    case "dedicatedSupport":
      return p.support === "dedicated";
    case "customIntegrations":
      return p.customIntegrations;
    case "automation":
      // All plans can build automations, gated by limits instead.
      return true;
    case "aiWorkflowGenerator":
      // AI natural-language→workflow is a Pro+ feature.
      return planMeets(plan, "pro");
    case "projects":
    case "teamMembers":
    case "storage":
    case "apiCalls":
      return true; // everyone has access, just different limits
    default:
      return false;
  }
}

/** Check a numeric limit (e.g. can create one more project). */
export function withinLimit(
  plan: PlanId,
  feature:
    | "projects"
    | "teamMembers"
    | "storage"
    | "apiCalls"
    | "automationWorkflows"
    | "automationExecutions",
  current: number
): boolean {
  const limits = getPermissions(plan).limits;
  switch (feature) {
    case "projects":
      return current < limits.projects;
    case "teamMembers":
      return current < limits.teamMembers;
    case "storage":
      return limits.storageGb === 0 || current < limits.storageGb;
    case "apiCalls":
      return limits.apiCallsPerMonth === 0 || current < limits.apiCallsPerMonth;
    case "automationWorkflows":
      return current < limits.automationWorkflows;
    case "automationExecutions":
      return (
        limits.automationExecutionsPerMonth === 0 ||
        current < limits.automationExecutionsPerMonth
      );
    default:
      return false;
  }
}
