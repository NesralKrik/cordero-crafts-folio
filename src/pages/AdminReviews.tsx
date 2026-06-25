import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAdmin } from '@/hooks/useAdmin';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { Star, Trash2, Check, X, ExternalLink, LogOut } from 'lucide-react';

interface Review {
  id: string;
  project_title_snapshot: string;
  client_name: string;
  client_email: string;
  rating: number;
  comment: string;
  project_link: string | null;
  image_urls: string[];
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

const AdminReviews: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading } = useAdmin();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [tab, setTab] = useState<'pending' | 'approved' | 'rejected'>('pending');

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) navigate('/admin/login', { replace: true });
  }, [user, isAdmin, loading, navigate]);

  const load = async () => {
    const { data } = await supabase
      .from('reviews')
      .select('id,project_title_snapshot,client_name,client_email,rating,comment,project_link,image_urls,status,created_at')
      .order('created_at', { ascending: false });
    setReviews((data ?? []) as Review[]);
  };
  useEffect(() => { if (isAdmin) load(); }, [isAdmin]);

  const act = async (id: string, action: 'approve' | 'reject' | 'delete') => {
    const { data, error } = await supabase.functions.invoke('approve-review', { body: { id, action } });
    if (error || (data as any)?.error) {
      toast({ title: 'Action failed', description: (data as any)?.error ?? error?.message, variant: 'destructive' });
      return;
    }
    toast({ title: `Review ${action}d` });
    load();
  };

  if (loading || !isAdmin) return <div className="min-h-screen flex items-center justify-center">Loading…</div>;

  const filtered = reviews.filter((r) => r.status === tab);

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link to="/" className="text-sm text-muted-foreground hover:text-accent">← Back to site</Link>
            <h1 className="text-2xl md:text-3xl font-bold mt-2">Review Approvals</h1>
          </div>
          <Button variant="outline" size="sm" onClick={() => supabase.auth.signOut().then(() => navigate('/'))}>
            <LogOut size={14} className="mr-2" /> Sign out
          </Button>
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
          <TabsList>
            <TabsTrigger value="pending">Pending ({reviews.filter((r) => r.status === 'pending').length})</TabsTrigger>
            <TabsTrigger value="approved">Approved ({reviews.filter((r) => r.status === 'approved').length})</TabsTrigger>
            <TabsTrigger value="rejected">Rejected ({reviews.filter((r) => r.status === 'rejected').length})</TabsTrigger>
          </TabsList>

          <TabsContent value={tab} className="mt-6 space-y-4">
            {filtered.length === 0 && <p className="text-muted-foreground text-sm">No reviews here yet.</p>}
            {filtered.map((r) => (
              <div key={r.id} className="glass-card p-5 rounded-xl">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline">{r.project_title_snapshot}</Badge>
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={16} className={i < r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/40'} />
                        ))}
                      </div>
                    </div>
                    <p className="font-medium">{r.client_name} <span className="text-muted-foreground text-sm">· {r.client_email}</span></p>
                    <p className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-2">
                    {r.status !== 'approved' && (
                      <Button size="sm" onClick={() => act(r.id, 'approve')}><Check size={14} className="mr-1" />Approve</Button>
                    )}
                    {r.status !== 'rejected' && (
                      <Button size="sm" variant="outline" onClick={() => act(r.id, 'reject')}><X size={14} className="mr-1" />Reject</Button>
                    )}
                    <Button size="sm" variant="destructive" onClick={() => { if (confirm('Delete this review permanently?')) act(r.id, 'delete'); }}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
                <p className="mt-3 text-sm whitespace-pre-wrap">{r.comment}</p>
                {r.project_link && (
                  <a href={r.project_link} target="_blank" rel="noreferrer" className="inline-flex items-center text-sm text-accent mt-2 hover:underline">
                    <ExternalLink size={12} className="mr-1" />{r.project_link}
                  </a>
                )}
                {r.image_urls.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {r.image_urls.map((u) => (
                      <a key={u} href={u} target="_blank" rel="noreferrer">
                        <img src={u} alt="proof" className="h-20 w-20 object-cover rounded border border-border" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminReviews;
