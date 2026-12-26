"use client";

import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  Bold,
  Heading1,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Quote,
  Underline,
} from "lucide-react";
import { useRef, useState } from "react";

interface RichTextEditorProps {
  onChange: (html: string) => void;
  placeholder?: string;
}

interface ToolbarAction {
  label: string;
  icon: typeof Bold;
  command: string;
  value?: string;
}

const TOOLBAR_GROUPS: ToolbarAction[][] = [
  [
    { label: "Bold", icon: Bold, command: "bold" },
    { label: "Italic", icon: Italic, command: "italic" },
    { label: "Underline", icon: Underline, command: "underline" },
  ],
  [
    { label: "Heading 1", icon: Heading1, command: "formatBlock", value: "H1" },
    { label: "Heading 2", icon: Heading2, command: "formatBlock", value: "H2" },
    { label: "Blockquote", icon: Quote, command: "formatBlock", value: "BLOCKQUOTE" },
  ],
  [
    { label: "Bulleted List", icon: List, command: "insertUnorderedList" },
    { label: "Numbered List", icon: ListOrdered, command: "insertOrderedList" },
  ],
  [
    { label: "Align Left", icon: AlignLeft, command: "justifyLeft" },
    { label: "Align Center", icon: AlignCenter, command: "justifyCenter" },
    { label: "Justify", icon: AlignJustify, command: "justifyFull" },
  ],
];

export function RichTextEditor({
  onChange,
  placeholder = "Begin drafting legal brief...",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isEmpty, setIsEmpty] = useState(true);

  const syncContent = () => {
    const el = editorRef.current;
    if (!el) return;
    const text = el.textContent?.trim() ?? "";
    setIsEmpty(text.length === 0);
    onChange(text.length === 0 ? "" : el.innerHTML);
  };

  const applyFormat = (command: string, value?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, value);
    syncContent();
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Rich Text Editor Toolbar */}
      <div
        role="toolbar"
        aria-label="Formatting toolbar"
        className="flex flex-wrap items-center gap-2 border border-on-surface bg-surface-container-low p-2"
      >
        {TOOLBAR_GROUPS.map((group, groupIndex) => (
          <div
            key={groupIndex}
            className={
              groupIndex < TOOLBAR_GROUPS.length - 1
                ? "flex items-center gap-1 border-r border-on-surface pr-2"
                : "flex items-center gap-1"
            }
          >
            {group.map(({ label, icon: Icon, command, value }) => (
              <button
                key={label}
                type="button"
                title={label}
                aria-label={label}
                onMouseDown={(event) => {
                  // Keep cursor selection inside the editor when clicking toolbar controls.
                  event.preventDefault();
                }}
                onClick={() => applyFormat(command, value)}
                className="cursor-pointer rounded p-1.5 text-on-surface transition-colors hover:bg-surface-container hover:text-primary"
              >
                <Icon className="h-5 w-5" />
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Editor Area */}
      <div className="relative">
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Legal brief content"
          data-empty={isEmpty ? "true" : "false"}
          data-placeholder={placeholder}
          onInput={syncContent}
          onBlur={syncContent}
          className="rich-editor min-h-[400px] w-full border border-on-surface bg-white p-4 font-body-md text-body-md leading-relaxed text-on-surface outline-none focus-within:border-2 focus-within:border-primary-container focus:border-2 focus:border-primary-container"
        />
      </div>
    </div>
  );
}
