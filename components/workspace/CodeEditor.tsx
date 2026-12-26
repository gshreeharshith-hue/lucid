"use client";

import Editor, { type EditorProps } from "@monaco-editor/react";
import { useRef } from "react";

import { useIsDark } from "@/hooks/useIsDark";
import { DARK_THEME, defineThemes, LIGHT_THEME } from "@/lib/monaco-theme";

const PLACEHOLDER = "Paste or type your code here…";

// Defined outside the component so Monaco isn't handed a new object, and made to
// re-apply every option, on each keystroke.
const options: EditorProps["options"] = {
  ariaLabel: "Code to explain",
  placeholder: PLACEHOLDER,
  // By default Monaco keeps the Tab key for indenting, which traps keyboard users
  // inside it. People mostly paste here, so letting Tab move on is the better deal.
  tabFocusMode: true,
  fontFamily: "var(--font-jetbrains-mono), monospace",
  fontLigatures: true,
  fontSize: 14,
  lineHeight: 24,
  padding: { top: 16, bottom: 16 },
  wordWrap: "on",
  automaticLayout: true,
  scrollBeyondLastLine: false,
  // Let the page scroll once the editor reaches its end (matters on phones).
  scrollbar: { alwaysConsumeMouseWheel: false },
  // This is a reading tool, not an IDE: switch off suggestions and squiggles.
  minimap: { enabled: false },
  stickyScroll: { enabled: false },
  quickSuggestions: false,
  suggestOnTriggerCharacters: false,
  parameterHints: { enabled: false },
  renderValidationDecorations: "off",
  overviewRulerLanes: 0,
  lineNumbersMinChars: 3,
};

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  /** Monaco language id. "plaintext" when unknown. */
  language: string;
}

export function CodeEditor({ value, onChange, language }: CodeEditorProps) {
  const isDark = useIsDark();
  // Where the cursor was in the plain text area, or null if it wasn't focused.
  const cursorRef = useRef<number | null>(null);

  return (
    <Editor
      value={value}
      onChange={(next) => onChange(next ?? "")}
      language={language}
      theme={isDark ? DARK_THEME : LIGHT_THEME}
      beforeMount={defineThemes}
      onMount={(editor, monaco) => {
        // Monaco measures character widths once. If our font finishes loading
        // afterwards, the cursor would sit in the wrong place without this.
        void document.fonts.ready.then(() => monaco.editor.remeasureFonts());

        // Someone was already typing, so let them carry on from the same place.
        const position =
          cursorRef.current !== null &&
          editor.getModel()?.getPositionAt(cursorRef.current);
        if (position) {
          editor.setPosition(position);
          editor.focus();
        }
      }}
      // Monaco is a large download from a CDN. Until it arrives, and for good if
      // it's blocked or the visitor is offline, a plain text area does the job.
      loading={
        <textarea
          value={value}
          onChange={(event) => {
            cursorRef.current = event.target.selectionStart;
            onChange(event.target.value);
          }}
          onSelect={(event) => {
            cursorRef.current = event.currentTarget.selectionStart;
          }}
          onBlur={() => {
            cursorRef.current = null;
          }}
          aria-label="Code to explain"
          placeholder={PLACEHOLDER}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="size-full resize-none bg-transparent py-4 pr-4 pl-15 font-mono text-sm leading-6 outline-none placeholder:text-muted-foreground"
        />
      }
      options={options}
    />
  );
}
