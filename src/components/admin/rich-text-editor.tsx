"use client";

import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Subscript,
  Superscript,
  Table2,
  Underline,
  Undo2,
  Unlink,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  InsertImageDialog,
  InsertLinkDialog,
  InsertTableDialog,
} from "@/components/admin/editor-insert-dialogs";

interface RichTextEditorProps {
  initialHtml?: string;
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
    { label: "Undo", icon: Undo2, command: "undo" },
    { label: "Redo", icon: Redo2, command: "redo" },
  ],
  [
    { label: "Bold", icon: Bold, command: "bold" },
    { label: "Italic", icon: Italic, command: "italic" },
    { label: "Underline", icon: Underline, command: "underline" },
    { label: "Strikethrough", icon: Strikethrough, command: "strikeThrough" },
    { label: "Superscript", icon: Superscript, command: "superscript" },
    { label: "Subscript", icon: Subscript, command: "subscript" },
  ],
  [
    { label: "Paragraph", icon: Pilcrow, command: "formatBlock", value: "P" },
    { label: "Heading 1", icon: Heading1, command: "formatBlock", value: "H1" },
    { label: "Heading 2", icon: Heading2, command: "formatBlock", value: "H2" },
    { label: "Heading 3", icon: Heading3, command: "formatBlock", value: "H3" },
    {
      label: "Blockquote",
      icon: Quote,
      command: "formatBlock",
      value: "BLOCKQUOTE",
    },
  ],
  [
    { label: "Bulleted List", icon: List, command: "insertUnorderedList" },
    { label: "Numbered List", icon: ListOrdered, command: "insertOrderedList" },
    { label: "Indent", icon: IndentIncrease, command: "indent" },
    { label: "Outdent", icon: IndentDecrease, command: "outdent" },
  ],
  [
    { label: "Align Left", icon: AlignLeft, command: "justifyLeft" },
    { label: "Align Center", icon: AlignCenter, command: "justifyCenter" },
    { label: "Align Right", icon: AlignRight, command: "justifyRight" },
    { label: "Justify", icon: AlignJustify, command: "justifyFull" },
  ],
];

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeHtmlText(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function RichTextEditor({
  initialHtml = "",
  onChange,
  placeholder = "Begin drafting legal brief...",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const initializedRef = useRef(false);

  const [isEmpty, setIsEmpty] = useState(initialHtml.trim().length === 0);
  const [wordCount, setWordCount] = useState(0);
  const [activeDialog, setActiveDialog] = useState<
    "link" | "image" | "table" | null
  >(null);
  const [selectedTextForLink, setSelectedTextForLink] = useState("");

  useEffect(() => {
    const el = editorRef.current;
    if (!el || initializedRef.current) return;
    initializedRef.current = true;
    if (initialHtml) {
      el.innerHTML = initialHtml;
      const trimmed = (el.textContent ?? "").trim();
      const hasRichMedia = Boolean(el.querySelector("img, table, hr"));
      setIsEmpty(trimmed.length === 0 && !hasRichMedia);
      setWordCount(trimmed ? trimmed.split(/\s+/).length : 0);
    }
  }, [initialHtml]);

  const syncContent = () => {
    const el = editorRef.current;
    if (!el) return;
    const rawText = el.textContent ?? "";
    const trimmed = rawText.trim();
    const hasRichMedia = Boolean(el.querySelector("img, table, hr"));
    const empty = trimmed.length === 0 && !hasRichMedia;

    setIsEmpty(empty);
    setWordCount(trimmed ? trimmed.split(/\s+/).length : 0);
    onChange(empty ? "" : el.innerHTML);
  };

  const saveSelection = () => {
    const el = editorRef.current;
    const selection = window.getSelection();
    if (!el || !selection || selection.rangeCount === 0) {
      savedRangeRef.current = null;
      return "";
    }
    const range = selection.getRangeAt(0);
    if (el.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
      return selection.toString();
    }
    savedRangeRef.current = null;
    return "";
  };

  const restoreSelection = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const selection = window.getSelection();
    if (selection && savedRangeRef.current) {
      selection.removeAllRanges();
      selection.addRange(savedRangeRef.current);
    }
  };

  const applyFormat = (command: string, value?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, value);
    syncContent();
  };

  const insertHtmlAtCursor = (html: string) => {
    restoreSelection();
    document.execCommand("insertHTML", false, html);
    savedRangeRef.current = null;
    syncContent();
  };

  const handleInsertInlineCode = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const selection = window.getSelection();
    const text = selection?.toString() || "code";
    document.execCommand(
      "insertHTML",
      false,
      `<code>${escapeHtmlText(text)}</code>`
    );
    syncContent();
  };

  const handleOpenLinkDialog = () => {
    const selected = saveSelection();
    setSelectedTextForLink(selected);
    setActiveDialog("link");
  };

  const handleOpenImageDialog = () => {
    saveSelection();
    setActiveDialog("image");
  };

  const handleOpenTableDialog = () => {
    saveSelection();
    setActiveDialog("table");
  };

  const readTimeMinutes = Math.max(1, Math.ceil(wordCount / 220));

  return (
    <div className="flex flex-col gap-4">
      {/* Comprehensive Rich Text Toolbar */}
      <div
        role="toolbar"
        aria-label="Formatting toolbar"
        className="flex flex-wrap items-center gap-1.5 border border-on-surface bg-surface-container-low p-2"
      >
        {TOOLBAR_GROUPS.map((group, groupIndex) => (
          <div
            key={groupIndex}
            className="flex items-center gap-0.5 border-r border-on-surface/40 pr-1.5"
          >
            {group.map(({ label, icon: Icon, command, value }) => (
              <button
                key={label}
                type="button"
                title={label}
                aria-label={label}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => applyFormat(command, value)}
                className="cursor-pointer rounded p-1.5 text-on-surface transition-colors hover:bg-surface-container hover:text-primary"
              >
                <Icon className="h-[18px] w-[18px]" />
              </button>
            ))}
          </div>
        ))}

        {/* Rich Media & Structural Inserts */}
        <div className="flex items-center gap-0.5 border-r border-on-surface/40 pr-1.5">
          <button
            type="button"
            title="Insert Link"
            aria-label="Insert Link"
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleOpenLinkDialog}
            className="cursor-pointer rounded p-1.5 text-on-surface transition-colors hover:bg-surface-container hover:text-primary"
          >
            <Link2 className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            title="Remove Link"
            aria-label="Remove Link"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => applyFormat("unlink")}
            className="cursor-pointer rounded p-1.5 text-on-surface transition-colors hover:bg-surface-container hover:text-primary"
          >
            <Unlink className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            title="Insert Image"
            aria-label="Insert Image"
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleOpenImageDialog}
            className="cursor-pointer rounded p-1.5 text-on-surface transition-colors hover:bg-surface-container hover:text-primary"
          >
            <ImageIcon className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            title="Insert Table"
            aria-label="Insert Table"
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleOpenTableDialog}
            className="cursor-pointer rounded p-1.5 text-on-surface transition-colors hover:bg-surface-container hover:text-primary"
          >
            <Table2 className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            title="Insert Divider"
            aria-label="Insert Divider"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => applyFormat("insertHorizontalRule")}
            className="cursor-pointer rounded p-1.5 text-on-surface transition-colors hover:bg-surface-container hover:text-primary"
          >
            <Minus className="h-[18px] w-[18px]" />
          </button>
        </div>

        {/* Code & Cleanup */}
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            title="Inline Code"
            aria-label="Inline Code"
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleInsertInlineCode}
            className="cursor-pointer rounded p-1.5 text-on-surface transition-colors hover:bg-surface-container hover:text-primary"
          >
            <Code className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            title="Clear Formatting"
            aria-label="Clear Formatting"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => applyFormat("removeFormat")}
            className="cursor-pointer rounded p-1.5 text-on-surface transition-colors hover:bg-surface-container hover:text-primary"
          >
            <RemoveFormatting className="h-[18px] w-[18px]" />
          </button>
        </div>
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
          className="rich-editor min-h-[420px] w-full overflow-x-auto border border-on-surface bg-white p-5 font-body-md text-body-md leading-relaxed text-on-surface outline-none focus:border-2 focus:border-primary-container"
        />
      </div>

      {/* Editor Status Bar */}
      <div className="flex items-center justify-between font-label-caps text-label-caps text-on-surface-variant">
        <span>
          {wordCount} {wordCount === 1 ? "word" : "words"}
        </span>
        <span>
          {wordCount === 0 ? "Draft empty" : `~${readTimeMinutes} min read`}
        </span>
      </div>

      {/* Insert Dialogs */}
      {activeDialog === "link" && (
        <InsertLinkDialog
          initialText={selectedTextForLink}
          onClose={() => setActiveDialog(null)}
          onInsert={({ url, text }) => {
            setActiveDialog(null);
            insertHtmlAtCursor(
              `<a href="${escapeHtmlAttr(url)}" target="_blank" rel="noopener noreferrer">${escapeHtmlText(text)}</a>`
            );
          }}
        />
      )}

      {activeDialog === "image" && (
        <InsertImageDialog
          onClose={() => setActiveDialog(null)}
          onInsert={({ url, alt, caption }) => {
            setActiveDialog(null);
            const imgHtml = `<img src="${escapeHtmlAttr(url)}" alt="${escapeHtmlAttr(alt)}" loading="lazy" />`;
            const html = caption
              ? `<figure>${imgHtml}<figcaption>${escapeHtmlText(caption)}</figcaption></figure><p><br></p>`
              : `<figure>${imgHtml}</figure><p><br></p>`;
            insertHtmlAtCursor(html);
          }}
        />
      )}

      {activeDialog === "table" && (
        <InsertTableDialog
          onClose={() => setActiveDialog(null)}
          onInsert={({ rows, cols, includeHeader }) => {
            setActiveDialog(null);
            const headerHtml = includeHeader
              ? `<thead><tr>${Array.from({ length: cols }, (_, i) => `<th>Header ${i + 1}</th>`).join("")}</tr></thead>`
              : "";
            const bodyRowsCount = includeHeader ? Math.max(1, rows - 1) : rows;
            const bodyHtml = `<tbody>${Array.from(
              { length: bodyRowsCount },
              () =>
                `<tr>${Array.from({ length: cols }, () => "<td>Cell</td>").join("")}</tr>`
            ).join("")}</tbody>`;
            insertHtmlAtCursor(`<table>${headerHtml}${bodyHtml}</table><p><br></p>`);
          }}
        />
      )}
    </div>
  );
}
