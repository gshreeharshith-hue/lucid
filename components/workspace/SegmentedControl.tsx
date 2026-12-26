import { RadioGroup } from "radix-ui";

import type { Option } from "@/lib/explain-options";

interface SegmentedControlProps<T extends string> {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
}

/**
 * A row of mutually exclusive choices. It looks like tabs but behaves like radio
 * buttons (Radix handles arrow keys and screen reader roles), because picking one
 * changes a setting rather than switching to another panel.
 */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <RadioGroup.Root
      aria-label={label}
      value={value}
      // Radix types this as string, but it can only be one of our own values.
      onValueChange={(next) => onChange(next as T)}
      className="flex w-fit flex-wrap gap-1 rounded-lg border bg-background/60 p-1"
    >
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          className="h-8 rounded-md px-3 text-sm whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=checked]:bg-brand-violet/20 data-[state=checked]:text-foreground"
        >
          {option.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
