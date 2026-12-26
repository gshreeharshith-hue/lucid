import type { Mode } from "@/types/explain";

export interface CodeExample {
  id: string;
  title: string;
  /** Phrased as a request: shown on the empty state's buttons. */
  prompt: string;
  mode: Mode;
  code: string;
}

export const examples: readonly CodeExample[] = [
  {
    id: "find-pair",
    title: "Find a pair (Python)",
    prompt: "Find the bug in this Python loop",
    mode: "bugs",
    code: `def has_pair(nums, target):
    for i in range(len(nums)):
        for j in range(len(nums)):
            if nums[i] + nums[j] == target:
                return True
    return False


print(has_pair([1, 4, 6, 9], 10))
`,
  },
  {
    id: "debounce",
    title: "Debounce (JavaScript)",
    prompt: "Explain a JavaScript debounce",
    mode: "explain",
    code: `function debounce(fn, delay) {
  let timer;

  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

const search = debounce((query) => {
  console.log("Searching for", query);
}, 300);
`,
  },
  {
    id: "binary-search",
    title: "Binary search (Java)",
    prompt: "How fast is this Java search?",
    mode: "complexity",
    code: `public class Search {
    static int binarySearch(int[] sorted, int target) {
        int low = 0;
        int high = sorted.length - 1;

        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (sorted[mid] == target) return mid;
            if (sorted[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }
}
`,
  },
];
