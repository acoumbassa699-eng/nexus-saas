// Team & project service — business logic for team management.

import type { UserRole } from "@/types";

export const roleHierarchy: Record<UserRole, number> = {
  owner: 4,
  admin: 3,
  member: 2,
  viewer: 1,
  billing: 2,
};

export function canManageMembers(actorRole: UserRole, targetRole: UserRole): boolean {
  return roleHierarchy[actorRole] > roleHierarchy[targetRole];
}

export function canChangeRole(actorRole: UserRole, newRole: UserRole): boolean {
  // Only owners can assign admin/owner roles.
  if (newRole === "owner" || newRole === "admin") {
    return actorRole === "owner";
  }
  return actorRole === "owner" || actorRole === "admin";
}

export function canAccessProject(role: UserRole): boolean {
  return roleHierarchy[role] >= roleHierarchy.viewer;
}

export function canEditProject(role: UserRole): boolean {
  return roleHierarchy[role] >= roleHierarchy.member;
}

export function canDeleteProject(role: UserRole): boolean {
  return roleHierarchy[role] >= roleHierarchy.admin;
}
