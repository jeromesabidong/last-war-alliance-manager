/** Highest first. */
export const ROLES = ["R5", "R4", "R3", "R2", "R1"] as const;

export type Role = (typeof ROLES)[number];

export const isRole = (value: unknown): value is Role => ROLES.includes(value as Role);

/** What the game calls the roles that have a title. */
export const ROLE_TITLES: Partial<Record<Role, string>> = { R5: "Leader", R4: "Officer" };
