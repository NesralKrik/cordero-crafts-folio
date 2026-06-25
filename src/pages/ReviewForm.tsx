import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip';
import { toast } from '@/hooks/use-toast';
import { Star, Info, Upload, X } from 'lucide-react';

interface ContextData {
  mode: 'create' | 'edit';
  project_title: string;
  client_name: string;
  client_email: string;
  rating?: number;
  comment?: string;
  project_link?: string | null;
  image_urls?: string[];
}

const StarPicker: React.FC<{ value: number; onChange: (n: number) => void }> = ({ value, onChange }) => {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          className="p-1"
        >
          <Star size={32} className={(hover || value) >= n ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/40'} />
        </button>
      ))}
    </div>
  );
};

const ReviewForm: React.FC = () => {
  const { token, editToken } = useParams<{ token?: string; editToken?: string }>();
  const navigate = useNavigate();
  const [ctx, setCtx] = useState<ContextData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [email, setEmail] = useState('');
  const [projectLink, setProjectLink] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchCtx = async () => {
      try {
        const qs = token ? `invite_token=${encodeURIComponent(token)}` : `edit_token=${encodeURIComponent(editToken!)}`;
        const url = `https://dbfmuhbknhhcovwbpklk.supabase.co/functions/v1/submit-review?${qs}`;
        const res = await fetch(url);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load');
        if (data.mode === 'create') {
          setCtx({
            mode: 'create',
            project_title: data.invite.project_title_snapshot,
            client_name: data.invite.client_name,
            client_email: data.invite.client_email,
          });
          setEmail(data.invite.client_email);
        } else {
          setCtx({
            mode: 'edit',
            project_title: data.review.project_title_snapshot,
            client_name: data.review.client_name,
            client_email: data.review.client_email,
            rating: data.review.rating,
            comment: data.review.comment,
            project_link: data.review.project_link,
            image_urls: data.review.image_urls,
          });
          setEmail(data.review.client_email);
          setRating(data.review.rating);
          setComment(data.review.comment);
          setProjectLink(data.review.project_link ?? '');
          setImages(data.review.image_urls ?? []);
        }
      } catch (err: any) {
        setError(err?.message ?? 'Failed to load');
      } finally {
        setLoading(false);
      }
    };
    fetchCtx();
  }, [token, editToken]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    if (images.length + files.length > 4) {
      toast({ title: 'Maximum 4 images', variant: 'destructive' });
      return;
    }
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        if (file.size > 5 * 1024 * 1024) {
          toast({ title: `${file.name} is over 5MB`, variant: 'destructive' });
          continue;
        }
        const ext = file.name.split('.').pop() ?? 'jpg';
        const path = `reviews/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from('service-attachments').upload(path, file, { contentType: file.type });
        if (error) throw error;
        const { data } = supabase.storage.from('service-attachments').getPublicUrl(path);
        uploaded.push(data.publicUrl);
      }
      setImages((prev) => [...prev, ...uploaded]);
    } catch (err: any) {
      toast({ title: 'Upload failed', description: err?.message, variant: 'destructive' });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) return toast({ title: 'Please select a star rating', variant: 'destructive' });
    if (!comment.trim()) return toast({ title: 'Please write a comment', variant: 'destructive' });
    setSubmitting(true);
    try {
      const payload: any = {
        rating, comment, project_link: projectLink.trim() || null, image_urls: images, client_email: email,
      };
      if (ctx?.mode === 'edit') payload.edit_token = editToken;
      else payload.invite_token = token;

      const { data, error } = await supabase.functions.invoke('submit-review', { body: payload });
      if (error || (data as any)?.error) throw new Error((data as any)?.error ?? error?.message);
      toast({ title: ctx?.mode === 'edit' ? 'Review updated!' : 'Review submitted!' });
      navigate('/review/thanks', {
        replace: true,
        state: { editToken: (data as any).edit_token, expiresAt: (data as any).edit_expires_at, mode: ctx?.mode },
      });
    } catch (err: any) {
      toast({ title: 'Submission failed', description: err?.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading…</div>;
  if (error || !ctx) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-card p-8 rounded-xl text-center max-w-md">
          <h1 className="text-xl font-semibold mb-2">Cannot open this review</h1>
          <p className="text-muted-foreground text-sm">{error}</p>
          <Link to="/" className="text-accent hover:underline mt-4 inline-block">Back to site</Link>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <Link to="/" className="text-sm text-muted-foreground hover:text-accent">← Back to site</Link>
          <div className="glass-card p-6 md:p-8 rounded-xl mt-4">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">
              {ctx.mode === 'edit' ? 'Edit your review' : 'Share your experience'}
            </h1>
            <p className="text-muted-foreground mb-6">
              For project <strong>{ctx.project_title}</strong>
            </p>

            <form onSubmit={submit} className="space-y-5">
              <div>
                <Label>Project</Label>
                <Input value={ctx.project_title} disabled />
              </div>
              <div>
                <Label>Your name</Label>
                <Input value={ctx.client_name} disabled />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>

              <div>
                <Label>Rating *</Label>
                <StarPicker value={rating} onChange={setRating} />
              </div>

              <div>
                <Label htmlFor="comment">Your feedback *</Label>
                <Textarea id="comment" required value={comment} onChange={(e) => setComment(e.target.value)} rows={5} maxLength={2000} placeholder="What did you think of the work?" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <Label htmlFor="link">Project link <span className="text-muted-foreground font-normal">(optional)</span></Label>
                  <Tooltip>
                    <TooltipTrigger asChild><button type="button"><Info size={14} className="text-muted-foreground" /></button></TooltipTrigger>
                    <TooltipContent className="max-w-xs">Optional — a link to the live project helps validate your review, but isn't required.</TooltipContent>
                  </Tooltip>
                </div>
                <Input id="link" type="url" placeholder="https://…" value={projectLink} onChange={(e) => setProjectLink(e.target.value)} />
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Label>Screenshots / proof <span className="text-muted-foreground font-normal">(optional, max 4)</span></Label>
                  <Tooltip>
                    <TooltipTrigger asChild><button type="button"><Info size={14} className="text-muted-foreground" /></button></TooltipTrigger>
                    <TooltipContent className="max-w-xs">Optional — uploading screenshots helps confirm the authenticity of your review, but isn't required.</TooltipContent>
                  </Tooltip>
                </div>
                <div className="flex flex-wrap gap-2 mb-2">
                  {images.map((url) => (
                    <div key={url} className="relative">
                      <img src={url} alt="" className="h-20 w-20 object-cover rounded border border-border" />
                      <button type="button" onClick={() => setImages((p) => p.filter((u) => u !== url))} className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-0.5">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
                {images.length < 4 && (
                  <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => fileRef.current?.click()}>
                    <Upload size={14} className="mr-2" />{uploading ? 'Uploading…' : 'Add image'}
                  </Button>
                )}
                <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
              </div>

              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? 'Submitting…' : ctx.mode === 'edit' ? 'Update review' : '🚀 Submit review'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default ReviewForm;
