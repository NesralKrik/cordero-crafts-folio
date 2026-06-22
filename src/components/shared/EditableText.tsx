import React, { useState } from 'react';
import { Pencil, Check, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { useSiteContent } from '@/hooks/useSiteContent';
import { cn } from '@/lib/utils';

interface EditableTextProps {
  contentKey: string;
  as?: 'p' | 'span' | 'h1' | 'h2' | 'h3' | 'h4' | 'div';
  multiline?: boolean;
  className?: string;
  rows?: number;
  placeholder?: string;
}

// Only show edit UI in the Lovable editor / localhost, never on the published site.
const isEditableEnv =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname.includes('lovable.app'));

const EditableText: React.FC<EditableTextProps> = ({
  contentKey,
  as: Tag = 'p',
  multiline = true,
  className,
  rows = 5,
  placeholder,
}) => {
  const { content, updateContent } = useSiteContent();
  const value = content[contentKey] ?? '';

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const startEdit = () => {
    setDraft(value);
    setIsEditing(true);
  };

  const cancel = () => {
    setIsEditing(false);
    setDraft(value);
  };

  const save = async () => {
    setIsSaving(true);
    try {
      await updateContent(contentKey, draft);
      toast({ title: 'Saved', description: 'Content updated successfully.' });
      setIsEditing(false);
    } catch (err: any) {
      console.error(err);
      toast({
        title: 'Could not save',
        description: err?.message || 'You may not have permission to edit this content.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isEditing) {
    return (
      <div className="space-y-2">
        {multiline ? (
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={rows}
            placeholder={placeholder}
            className="w-full"
          />
        ) : (
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={placeholder}
          />
        )}
        <div className="flex gap-2">
          <Button onClick={save} disabled={isSaving} size="sm" className="gap-1">
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            Save
          </Button>
          <Button onClick={cancel} disabled={isSaving} variant="outline" size="sm" className="gap-1">
            <X className="h-4 w-4" />
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('group relative', isEditableEnv && 'inline-block w-full')}>
      <Tag className={cn(className, 'whitespace-pre-line')}>{value}</Tag>
      {isEditableEnv && (
        <button
          type="button"
          onClick={startEdit}
          aria-label="Edit text"
          className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 hover:bg-violet-600 text-white p-1.5 rounded-full shadow-md"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};

export default EditableText;
