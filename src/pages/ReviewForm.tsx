import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip';
import { toast } from '@/hooks/use-toast';
import { Star, Info, Upload, X, MessageSquare, Send, ShieldAlert, Link as LinkIcon, Sparkles } from 'lucide-react';
import NesralLogo from '@/components/shared/NesralLogo';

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
    <div>
      <div className="flex gap-2 sm:gap-3" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onClick={() => onChange(n)}
            onMouseEnter={() => setHover(n)}
            className="transition-transform hover:scale-110"
          >
            <Star
              strokeWidth={1.75}
              className={`w-9 h-9 sm:w-12 sm:h-12 ${(hover || value) >= n ? 'fill-violet-600 text-violet-600' : 'text-violet-500/60'}`}
            />
          </button>
        ))}
      </div>
      <p className="text-xs sm:text-sm text-[#6B7280] mt-2 sm:mt-3">Click a star to rate</p>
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
  const [projectLink, setProjectLink] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const hadDark = root.classList.contains('dark');
    root.classList.remove('dark');
    return () => { if (hadDark) root.classList.add('dark'); };
  }, []);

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
          setRating(data.review.rating);
          setComment(data.review.comment);
          setProjectLink(data.review.project_link ?? '');
          setImages(data.review.image_urls ?? []);
          setConsent(true);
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
    if (images.length === 0) return toast({ title: 'Please upload at least one project image', variant: 'destructive' });
    if (!consent) return toast({ title: 'Please confirm the public display consent', variant: 'destructive' });
    setSubmitting(true);
    try {
      const payload: any = {
        rating,
        comment,
        project_link: projectLink.trim() || null,
        image_urls: images,
        client_email: ctx?.client_email,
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

  const commentLen = comment.length;

  return (
    <TooltipProvider>
        <div className="min-h-screen bg-[#f5f6fa] p-3 sm:p-6 md:p-10">
          <div className="max-w-[720px] mx-auto">
            <div className="bg-white border border-[#e5e7eb] rounded-2xl sm:rounded-[28px] shadow-sm overflow-hidden">
            {/* Header */}
            <div className="text-center pt-8 sm:pt-12 md:pt-14 px-5 sm:px-8">
              <NesralLogo size="sm" className="mb-6 sm:hidden" />
              <NesralLogo size="md" className="mb-8 hidden sm:inline-flex" />
              <div className="relative mx-auto w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center mb-5 sm:mb-6">
                {/* Sparkles decoration */}
                <Sparkles className="absolute -left-8 sm:-left-10 top-1 text-violet-300" size={12} strokeWidth={2} />
                <Sparkles className="absolute -left-11 sm:-left-14 top-7 sm:top-8 text-violet-200" size={9} strokeWidth={2} />
                <Sparkles className="absolute -left-6 sm:-left-8 top-12 sm:top-14 text-violet-300" size={11} strokeWidth={2} />
                <Sparkles className="absolute -right-8 sm:-right-10 top-1 text-violet-300" size={12} strokeWidth={2} />
                <Sparkles className="absolute -right-11 sm:-right-14 top-7 sm:top-8 text-violet-200" size={9} strokeWidth={2} />
                <Sparkles className="absolute -right-6 sm:-right-8 top-12 sm:top-14 text-violet-300" size={11} strokeWidth={2} />
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-violet-100 flex items-center justify-center relative">
                  <MessageSquare className="text-violet-600 w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2} fill="currentColor" fillOpacity={0.08} />
                  <Star className="absolute text-violet-600 fill-violet-600 w-2.5 h-2.5 sm:w-[11px] sm:h-[11px]" strokeWidth={2} style={{ bottom: '30%', right: '30%' }} />
                </div>
              </div>
              <h1 className="text-[26px] sm:text-[36px] md:text-[44px] leading-[1.1] font-extrabold text-[#111827] tracking-tight">
                {ctx.mode === 'edit' ? 'Edit your review' : 'Share Your Experience'}
              </h1>
              <p className="text-[#6B7280] text-[14px] sm:text-[16px] md:text-[17px] mt-3 sm:mt-4 max-w-md mx-auto leading-relaxed">
                Your feedback helps me improve<br />and serve you better.
              </p>
              <hr className="border-t border-border mt-6 sm:mt-10" />
            </div>

            <div className="px-5 sm:px-8 md:px-12 pt-6 sm:pt-9 pb-8 sm:pb-12">


              <form onSubmit={submit} className="space-y-5 sm:space-y-7">
                {/* Rating */}
                <div>
                  <Label className="font-bold text-base text-[#111827]">
                    Your Rating <span className="text-red-500">*</span>
                  </Label>
                  <div className="mt-3">
                    <StarPicker value={rating} onChange={setRating} />
                  </div>
                </div>

                {/* Comment */}
                <div>
                  <Label htmlFor="comment" className="font-bold text-base text-[#111827]">
                    Comments / Description <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative mt-2">
                    <Textarea
                      id="comment"
                      required
                      value={comment}
                      onChange={(e) => setComment(e.target.value.slice(0, 1000))}
                      rows={5}
                      maxLength={1000}
                      placeholder="Share your thoughts about the project, your experience, and the results..."
                      className="resize-none pr-16 bg-white text-[#111827] placeholder:text-[#6B7280] border-input"
                    />
                    <span className="absolute bottom-2 right-3 text-xs text-[#6B7280]">{commentLen}/1000</span>
                  </div>
                </div>

                {/* Confidential info warning */}
                <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3.5 text-sm">
                  <ShieldAlert size={18} className="text-amber-500 shrink-0 mt-0.5" />
                  <span className="text-amber-900">
                    Please do not share confidential, private, or sensitive information.
                  </span>
                </div>

                {/* Project link */}
                <div>
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="link" className="font-bold text-base text-[#111827]">
                      Project Link <span className="text-[#6B7280] font-normal">(optional)</span>
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button type="button" aria-label="More info">
                          <Info size={15} className="text-[#6B7280]" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        Please do not share confidential, private, or sensitive information.
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="relative mt-2">
                    <LinkIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" />
                    <Input
                      id="link"
                      type="url"
                      placeholder="https://your-project-link.com"
                      value={projectLink}
                      onChange={(e) => setProjectLink(e.target.value)}
                      className="pl-9 bg-white text-[#111827] placeholder:text-[#6B7280] border-input"
                    />
                  </div>
                </div>

                {/* Images */}
                <div>
                  <Label className="font-bold text-base text-[#111827]">
                    Project Image <span className="text-red-500">*</span>{' '}
                    <span className="text-[#6B7280] font-normal">(Required for authenticity)</span>
                  </Label>
                  <div className="mt-2">
                    {images.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {images.map((url) => (
                          <div key={url} className="relative">
                            <img src={url} alt="" className="h-20 w-20 object-cover rounded-lg border border-border" />
                            <button
                              type="button"
                              onClick={() => setImages((p) => p.filter((u) => u !== url))}
                              className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-0.5"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    {images.length < 4 && (
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        disabled={uploading}
                        className="w-full border-2 border-dashed border-violet-400 rounded-xl py-7 sm:py-10 flex flex-col items-center justify-center gap-2 text-sm hover:bg-violet-50/50 transition-colors"
                      >
                        <Upload size={22} className="text-violet-500" />
                        <span className="text-[#111827]">
                          {uploading ? 'Uploading…' : 'Click or drag an image to upload'}
                        </span>
                        <span className="text-xs text-[#6B7280]">JPG, PNG up to 5MB</span>
                      </button>
                    )}
                    <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
                  </div>
                </div>

                {/* Consent checkbox */}
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="consent"
                    checked={consent}
                    onCheckedChange={(v) => setConsent(v === true)}
                    className="mt-0.5 h-5 w-5 rounded-[6px] border-2 border-[#d1d5db] bg-white data-[state=checked]:bg-violet-600 data-[state=checked]:border-violet-600 data-[state=checked]:text-white"
                  />
                  <label htmlFor="consent" className="text-sm text-[#111827] leading-relaxed cursor-pointer">
                    By submitting, you agree that your review may be displayed publicly.
                  </label>
                </div>

                {/* Submit */}
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-violet-600 hover:bg-violet-700 text-white h-12 sm:h-14 text-sm sm:text-base font-bold rounded-xl shadow-lg shadow-violet-600/30"
                >
                  <Send size={18} className="mr-2" />
                  {submitting ? 'Sending…' : ctx.mode === 'edit' ? 'Update Review' : 'Submit Review'}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default ReviewForm;
