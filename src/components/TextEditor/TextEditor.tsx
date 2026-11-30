import type { Editor } from "@tiptap/react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useId, useState } from "react";

type TextEditorProps = {
  value: string;
  name: string;
  onChange: (event: { target: { name: string; value: string } }) => void;
};

export function TextEditor({ value, name, onChange }: TextEditorProps) {
  const hintId = useId();
  const editor = useEditor({
    content: value,
    extensions: [
      StarterKit.configure({
        link: { openOnClick: false, defaultProtocol: "https" },
      }),
    ],
    editorProps: {
      attributes: {
        id: name,
        role: "textbox",
        "aria-label": "Project description",
        "aria-multiline": "true",
        "aria-describedby": hintId,
        class:
          "prose prose-sm max-w-none min-h-[260px] px-5 py-4 outline-none break-words prose-pre:overflow-x-auto prose-a:text-indigo-600",
      },
    },
    onUpdate: ({ editor }) => {
      onChange({
        target: { name, value: editor.isEmpty ? "" : editor.getHTML() },
      });
    },
    immediatelyRender: false,
  });

  // Apply parent form resets without emitting another change or resetting the cursor as you type.
  useEffect(() => {
    if (editor && value !== editor.getHTML() && !(editor.isEmpty && !value)) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [editor, value]);

  const state = useEditorState({
    editor,
    selector: ({ editor }) =>
      editor
        ? {
            empty: editor.isEmpty,
            words: editor.getText().trim().split(/\s+/).filter(Boolean).length,
          }
        : null,
  });
  const empty = state?.empty ?? editor?.isEmpty ?? true;
  const words =
    state?.words ??
    editor?.getText().trim().split(/\s+/).filter(Boolean).length ??
    0;

  return (
    <div className="mt-2 overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
      {editor ? (
        <MenuBar editor={editor} />
      ) : (
        <p className="p-3 text-sm text-gray-500">Loading editor…</p>
      )}
      <div className="relative">
        {empty && (
          <p
            aria-hidden="true"
            className="pointer-events-none absolute left-5 right-5 top-4 text-sm text-gray-400"
          >
            What are you building? Describe your idea, goals, and how others can
            help.
          </p>
        )}
        <EditorContent editor={editor} />
      </div>
      <div className="flex flex-wrap justify-between gap-2 border-t border-gray-100 bg-gray-50 px-4 py-2 text-xs text-gray-500">
        <span id={hintId}>
          Select text to format it. Paste a URL to add a link.
        </span>
        <span>
          {words} {words === 1 ? "word" : "words"}
        </span>
      </div>
    </div>
  );
}

const buttonClass =
  "rounded-md px-2.5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 aria-pressed:bg-indigo-100 aria-pressed:text-indigo-800";

function MenuBar({ editor }: { editor: Editor }) {
  const [showLink, setShowLink] = useState(false);
  const [url, setUrl] = useState("");
  const [linkError, setLinkError] = useState("");
  const linkId = useId();
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      underline: editor.isActive("underline"),
      strike: editor.isActive("strike"),
      bullet: editor.isActive("bulletList"),
      ordered: editor.isActive("orderedList"),
      quote: editor.isActive("blockquote"),
      code: editor.isActive("codeBlock"),
      link: editor.isActive("link"),
      block:
        [1, 2, 3, 4, 5, 6]
          .find((level) => editor.isActive("heading", { level }))
          ?.toString() ?? "paragraph",
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });

  const applyLink = () => {
    const input = url.trim();
    if (!input) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      const href = /^[a-z][a-z\d+.-]*:/i.test(input)
        ? input
        : `https://${input}`;
      try {
        const parsed = new URL(href);
        if (!["https:", "http:", "mailto:"].includes(parsed.protocol))
          throw new Error();
        if (
          !editor
            .chain()
            .focus()
            .extendMarkRange("link")
            .setLink({ href })
            .run()
        )
          throw new Error();
      } catch {
        setLinkError("Enter a valid website URL or mailto: email link.");
        return;
      }
    }
    setShowLink(false);
    setLinkError("");
  };

  const actions = [
    {
      label: "Bold",
      text: <strong>B</strong>,
      active: state.bold,
      run: () => editor.chain().focus().toggleBold().run(),
    },
    {
      label: "Italic",
      text: <em>I</em>,
      active: state.italic,
      run: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      label: "Underline",
      text: <u>U</u>,
      active: state.underline,
      run: () => editor.chain().focus().toggleUnderline().run(),
    },
    {
      label: "Strikethrough",
      text: <s>S</s>,
      active: state.strike,
      run: () => editor.chain().focus().toggleStrike().run(),
    },
    {
      label: "Bullet list",
      text: "• List",
      active: state.bullet,
      run: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      label: "Numbered list",
      text: "1. List",
      active: state.ordered,
      run: () => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      label: "Quote",
      text: "❝ Quote",
      active: state.quote,
      run: () => editor.chain().focus().toggleBlockquote().run(),
    },
    {
      label: "Code block",
      text: "</> Code",
      active: state.code,
      run: () => editor.chain().focus().toggleCodeBlock().run(),
    },
  ];

  return (
    <div className="border-b border-gray-200 bg-gray-50 p-2">
      <div
        role="group"
        aria-label="Description formatting"
        className="flex flex-wrap items-center gap-1"
      >
        <select
          aria-label="Text style"
          value={state.block}
          className="rounded-md border border-gray-200 bg-white p-2 text-sm focus:ring-2 focus:ring-indigo-500"
          onChange={(event) => {
            const value = event.target.value;
            if (value === "paragraph")
              editor.chain().focus().setParagraph().run();
            else
              editor
                .chain()
                .focus()
                .setHeading({ level: Number(value) as 1 | 2 | 3 | 4 | 5 | 6 })
                .run();
          }}
        >
          <option value="paragraph">Normal text</option>
          {[1, 2, 3, 4, 5, 6].map((level) => (
            <option key={level} value={level}>
              Heading {level}
            </option>
          ))}
        </select>
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            aria-label={action.label}
            title={action.label}
            aria-pressed={action.active}
            className={buttonClass}
            onMouseDown={(event) => event.preventDefault()}
            onClick={action.run}
          >
            {action.text}
          </button>
        ))}
        <button
          type="button"
          className={buttonClass}
          aria-pressed={state.link}
          aria-expanded={showLink}
          aria-controls={linkId}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            setUrl(String(editor.getAttributes("link").href ?? ""));
            setLinkError("");
            setShowLink(!showLink);
          }}
        >
          Link
        </button>
        <button
          type="button"
          className={buttonClass}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() =>
            editor.chain().focus().unsetAllMarks().clearNodes().run()
          }
        >
          Clear formatting
        </button>
        <div className="ml-auto flex gap-1">
          <button
            type="button"
            className={buttonClass}
            disabled={!state.canUndo}
            onClick={() => editor.chain().focus().undo().run()}
          >
            Undo
          </button>
          <button
            type="button"
            className={buttonClass}
            disabled={!state.canRedo}
            onClick={() => editor.chain().focus().redo().run()}
          >
            Redo
          </button>
        </div>
      </div>
      {showLink && (
        <div
          id={linkId}
          className="mt-2 rounded-lg border border-gray-200 bg-white p-3"
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              event.stopPropagation();
              applyLink();
            }
            if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              setShowLink(false);
              editor.commands.focus();
            }
          }}
        >
          <label
            htmlFor={`${linkId}-url`}
            className="mb-1 block text-xs font-medium text-gray-700"
          >
            Link URL (select text first)
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id={`${linkId}-url`}
              autoFocus
              type="text"
              inputMode="url"
              value={url}
              placeholder="https://example.com"
              aria-invalid={!!linkError}
              aria-describedby={linkError ? `${linkId}-error` : undefined}
              onChange={(event) => {
                setUrl(event.target.value);
                setLinkError("");
              }}
              className="min-w-0 flex-1 rounded-md border border-gray-300 p-2 text-sm"
            />
            <button type="button" className={buttonClass} onClick={applyLink}>
              Apply
            </button>
            <button
              type="button"
              className={buttonClass}
              onClick={() => {
                editor
                  .chain()
                  .focus()
                  .extendMarkRange("link")
                  .unsetLink()
                  .run();
                setShowLink(false);
              }}
            >
              Remove
            </button>
            <button
              type="button"
              className={buttonClass}
              onClick={() => {
                setShowLink(false);
                editor.commands.focus();
              }}
            >
              Cancel
            </button>
          </div>
          {linkError && (
            <p
              id={`${linkId}-error`}
              role="alert"
              className="mt-2 text-sm text-red-600"
            >
              {linkError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
