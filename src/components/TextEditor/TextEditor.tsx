import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useId } from "react";

import { EditorToolbar } from "./EditorToolbar";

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
        <EditorToolbar editor={editor} />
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
