export interface Language {
  /** Matches Monaco's language id, so the editor can use it directly. */
  id: string;
  label: string;
}

/** Shared by the landing page strip and the editor's language dropdown. */
export const languages: readonly Language[] = [
  { id: "python", label: "Python" },
  { id: "java", label: "Java" },
  { id: "cpp", label: "C++" },
  { id: "javascript", label: "JavaScript" },
  { id: "typescript", label: "TypeScript" },
  { id: "c", label: "C" },
  { id: "go", label: "Go" },
  { id: "rust", label: "Rust" },
  { id: "csharp", label: "C#" },
  { id: "php", label: "PHP" },
  { id: "ruby", label: "Ruby" },
  { id: "kotlin", label: "Kotlin" },
  { id: "swift", label: "Swift" },
  { id: "sql", label: "SQL" },
];

export function getLanguageLabel(id: string | null): string {
  return languages.find((language) => language.id === id)?.label ?? "Unknown";
}
