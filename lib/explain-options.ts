import type { Level, Mode } from "@/types/explain";

export const MAX_CODE_LENGTH = 8_000;

export interface Option<T extends string> {
  value: T;
  label: string;
}

export const levels: readonly Option<Level>[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "expert", label: "Expert" },
];

export const modes: readonly Option<Mode>[] = [
  { value: "explain", label: "Explain" },
  { value: "complexity", label: "Complexity" },
  { value: "bugs", label: "Find Bugs" },
  { value: "optimize", label: "Optimize" },
  { value: "convert", label: "Convert" },
];
