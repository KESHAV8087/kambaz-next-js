"use client";
import { useEffect, useRef } from "react";

const ALLOWED_TAGS = new Set([
  "P", "BR", "B", "STRONG", "I", "EM", "U", "UL", "OL", "LI", "DIV", "SPAN",
  "H3", "H4", "CODE", "PRE", "BLOCKQUOTE", "SUB", "SUP",
]);

// Faculty-written HTML is shown to students, so strip anything that could run code.
export function sanitizeHtml(html: string): string {
  if (typeof window === "undefined" || !html) return "";
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const root = doc.body.firstElementChild;
  if (!root) return "";
  const clean = (node: Element) => {
    for (const child of Array.from(node.children)) {
      if (!ALLOWED_TAGS.has(child.tagName)) {
        if (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED"].includes(child.tagName)) {
          child.remove();
        } else {
          child.replaceWith(doc.createTextNode(child.textContent ?? ""));
        }
        continue;
      }
      for (const attr of Array.from(child.attributes)) child.removeAttribute(attr.name);
      clean(child);
    }
  };
  clean(root);
  return root.innerHTML;
}

const richTextClasses =
  "[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-2 [&_b]:font-bold [&_strong]:font-bold";

export function SafeHtml({ html, className = "" }: { html: string; className?: string }) {
  return (
    <div
      className={`wd-rich-text ${richTextClasses} ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
    />
  );
}

const TOOLS = [
  { command: "bold", label: "B", title: "Bold", className: "font-bold" },
  { command: "italic", label: "I", title: "Italic", className: "italic" },
  { command: "underline", label: "U", title: "Underline", className: "underline" },
  { command: "insertUnorderedList", label: "• List", title: "Bulleted list", className: "" },
  { command: "insertOrderedList", label: "1. List", title: "Numbered list", className: "" },
];

export default function RichTextEditor({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (html: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // Only push the value into the editor when it differs, so typing doesn't move the caret.
  useEffect(() => {
    const el = ref.current;
    if (el && el.innerHTML !== value) el.innerHTML = sanitizeHtml(value);
  }, [value]);

  const exec = (command: string) => {
    ref.current?.focus();
    document.execCommand(command);
    if (ref.current) onChange(ref.current.innerHTML);
  };

  return (
    <div className="border border-gray-300 rounded bg-white">
      <div className="flex flex-wrap gap-1 border-b border-gray-300 bg-gray-50 px-2 py-1" role="toolbar" aria-label={`${label} formatting`}>
        {TOOLS.map((tool) => (
          <button
            key={tool.command}
            type="button"
            title={tool.title}
            aria-label={tool.title}
            className={`px-2 py-0.5 rounded text-sm hover:bg-gray-200 ${tool.className}`}
            onMouseDown={(e) => {
              e.preventDefault();
              exec(tool.command);
            }}
          >
            {tool.label}
          </button>
        ))}
      </div>
      <div
        id={id}
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        className={`min-h-28 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${richTextClasses}`}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
      />
    </div>
  );
}
