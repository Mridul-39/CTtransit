import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import { useEffect } from 'react';
import { Bold, Italic, Link as LinkIcon, List, ListOrdered, Quote, Undo2, Redo2 } from 'lucide-react';

interface Props {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditor({ content, onChange, placeholder }: Props) {
  const editor = useEditor({
    extensions: [StarterKit, Link.configure({ openOnClick: false })],
    content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content]);

  if (!editor) return null;

  const ToolBtn = ({ onClick, active, disabled, icon: Icon, title }: { onClick: () => void; active?: boolean; disabled?: boolean; icon: React.ElementType; title: string }) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="p-1.5 rounded transition-colors disabled:opacity-40"
      style={active ? { backgroundColor: '#1B4332', color: '#FFFFFF' } : { color: '#374151' }}
    >
      <Icon size={14} />
    </button>
  );

  return (
    <div className="rounded-lg overflow-hidden" style={{ border: '1px solid #E5E7EB' }}>
      <div className="flex items-center gap-0.5 px-2 py-1.5 flex-wrap" style={{ borderBottom: '1px solid #E5E7EB', backgroundColor: '#F5F6F5' }}>
        <select
          value={editor.isActive('heading', { level: 1 }) ? 'h1' : editor.isActive('heading', { level: 2 }) ? 'h2' : 'p'}
          onChange={e => {
            if (e.target.value === 'p') editor.chain().focus().setParagraph().run();
            else if (e.target.value === 'h1') editor.chain().focus().toggleHeading({ level: 1 }).run();
            else if (e.target.value === 'h2') editor.chain().focus().toggleHeading({ level: 2 }).run();
          }}
          className="text-xs px-2 py-1 rounded mr-1"
          style={{ border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF', color: '#374151' }}
        >
          <option value="p">Paragraph</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
        </select>

        <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} icon={Bold} title="Bold" />
        <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} icon={Italic} title="Italic" />
        <ToolBtn
          onClick={() => {
            const url = window.prompt('Enter URL');
            if (url) editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
          }}
          active={editor.isActive('link')}
          icon={LinkIcon}
          title="Link"
        />

        <div className="w-px h-4 mx-1" style={{ backgroundColor: '#E5E7EB' }} />

        <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} icon={List} title="Bullet List" />
        <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} icon={ListOrdered} title="Ordered List" />
        <ToolBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} icon={Quote} title="Blockquote" />

        <div className="w-px h-4 mx-1" style={{ backgroundColor: '#E5E7EB' }} />

        <ToolBtn onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} icon={Undo2} title="Undo" />
        <ToolBtn onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} icon={Redo2} title="Redo" />
      </div>

      <div className="relative">
        <EditorContent
          editor={editor}
          className="px-3 py-2 text-sm min-h-32 [&_.ProseMirror]:outline-none [&_.ProseMirror]:min-h-28 [&_.ProseMirror_p]:my-1 [&_.ProseMirror_h2]:text-lg [&_.ProseMirror_h2]:font-bold [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:pl-4 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:pl-4 [&_.ProseMirror_blockquote]:border-l-4 [&_.ProseMirror_blockquote]:pl-3 [&_.ProseMirror_blockquote]:opacity-70"
        />
        {editor.isEmpty && placeholder && (
          <p className="absolute top-2 left-3 text-sm pointer-events-none select-none" style={{ color: '#9CA3AF' }}>
            {placeholder}
          </p>
        )}
      </div>
    </div>
  );
}
