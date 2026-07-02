import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Star, ExternalLink } from 'lucide-react';

interface Review {
  id: string;
  project_title_snapshot: string;
  client_name: string;
  rating: number;
  comment: string;
  project_link: string | null;
  image_urls: string[];
  created_at: string;
}

const ReviewsRatingWidget: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [open, setOpen] = useState(false);

  const load = async () => {
    const { data } = await supabase
      .from('reviews')
      .select('id,project_title_snapshot,client_name,rating,comment,project_link,image_urls,created_at')
      .eq('approval_status', 'approved')
      .order('created_at', { ascending: false });
    setReviews((data ?? []) as Review[]);
  };

  useEffect(() => { load(); }, []);

  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="flex items-center gap-1.5 px-3 h-9 rounded-full bg-accent/10 hover:bg-accent/15 text-accent transition-colors"
          aria-label={`Overall project rating ${avg.toFixed(1)} out of 5`}
        >
          <Star size={14} className="fill-yellow-400 text-yellow-400" />
          <span className="text-sm font-semibold">{reviews.length ? avg.toFixed(1) : '—'}</span>
          <span className="text-xs text-muted-foreground">({reviews.length})</span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Star size={20} className="fill-yellow-400 text-yellow-400" />
            {reviews.length ? `Client Reviews — ${avg.toFixed(1)} / 5 (${reviews.length})` : 'Client Reviews'}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          {reviews.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-6">No approved reviews yet. Check back soon!</p>
          )}
          {reviews.map((r) => (
            <div key={r.id} className="border border-border rounded-lg p-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <p className="font-medium">{r.client_name}</p>
                  <p className="text-xs text-muted-foreground">{r.project_title_snapshot} · {new Date(r.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} className={i < r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/40'} />
                  ))}
                </div>
              </div>
              <p className="text-sm mt-2 whitespace-pre-wrap">{r.comment}</p>
              {r.project_link && (
                <a href={r.project_link} target="_blank" rel="noreferrer" className="inline-flex items-center text-xs text-accent mt-2 hover:underline">
                  <ExternalLink size={10} className="mr-1" />Visit project
                </a>
              )}
              {r.image_urls.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {r.image_urls.map((u) => (
                    <a key={u} href={u} target="_blank" rel="noreferrer">
                      <img src={u} alt="" className="h-16 w-16 object-cover rounded border border-border" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReviewsRatingWidget;
