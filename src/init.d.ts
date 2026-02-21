// Global type declarations for the Arcanum frontend.
// All shared types and interfaces belong here — no imports needed at usage sites.

type VaultCategory =
  | "all"
  | "social"
  | "banking"
  | "work"
  | "shopping"
  | "personal";

interface VaultEntry {
  id: string;
  title: string;
  username: string;
  password: string;
  url: string;
  category: VaultCategory;
  strength: "strong" | "medium" | "weak";
  lastModified: string;
  initials: string;
  color: string;
}
