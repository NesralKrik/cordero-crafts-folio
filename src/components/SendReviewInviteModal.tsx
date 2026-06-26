import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { callEditFn } from '@/lib/editClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { Send, Mail } from 'lucide-react';

interface Project { id: string; title: string }

const SendReviewInviteModal: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState<string>('');
  const [projectTitle, setProjectTitle] = useState<string>('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!open) return;
    supabase.from('projects').select('id,title').order('project_order').then(({ data }) => {
      setProjects((data ?? []) as Project[]);
    });
  }, [open]);

  const selectProject = (id: string) => {
    setProjectId(id);
    const p = projects.find((x) => x.id === id);
    if (p) setProjectTitle(p.title);
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectTitle.trim()) return toast({ title: 'Pick a project', variant: 'destructive' });
    setSending(true);
    try {
      const data = await callEditFn<{ ok?: boolean; review_url?: string; error?: string }>(
        'send_review_invite',
        {
          project_id: projectId || null,
          project_title: projectTitle,
          client_name: clientName,
          client_email: clientEmail,
        },
      );
      if (data?.error) throw new Error(data.error);
      toast({ title: 'Invite sent!', description: `Email sent to ${clientEmail}` });
      setOpen(false);
      setClientName(''); setClientEmail(''); setProjectId(''); setProjectTitle('');
    } catch (err: any) {
      toast({ title: 'Send failed', description: err?.message, variant: 'destructive' });
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="gap-2">
          <Mail size={14} />📩 Send Review Invite
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Send a review invite</DialogTitle></DialogHeader>
        <form onSubmit={send} className="space-y-4">
          <div>
            <Label>Project</Label>
            <Select value={projectId} onValueChange={selectProject}>
              <SelectTrigger><SelectValue placeholder="Choose a project" /></SelectTrigger>
              <SelectContent>
                {projects.map((p) => (<SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>))}
              </SelectContent>
            </Select>
            <Input className="mt-2" placeholder="Or type a custom project name" value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="cname">Client name</Label>
            <Input id="cname" required value={clientName} onChange={(e) => setClientName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="cemail">Client email</Label>
            <Input id="cemail" type="email" required value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} />
          </div>
          <Button type="submit" disabled={sending} className="w-full">
            <Send size={14} className="mr-2" />{sending ? 'Sending…' : '🚀 Send Review Invite'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SendReviewInviteModal;
