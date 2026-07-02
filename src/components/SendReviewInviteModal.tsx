import React, { useState } from 'react';
import { callEditFn } from '@/lib/editClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { Mail } from 'lucide-react';

const SendReviewInviteModal: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [projectTitle, setProjectTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [sending, setSending] = useState(false);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectTitle.trim()) return toast({ title: 'Project name is required', variant: 'destructive' });
    setSending(true);
    try {
      const data = await callEditFn<{ ok?: boolean; review_url?: string; error?: string }>(
        'send_review_invite',
        {
          project_id: null,
          project_title: projectTitle,
          client_name: clientName,
          client_email: clientEmail,
        },
      );
      if (data?.error) throw new Error(data.error);
      toast({ title: 'Invite sent!', description: `Email sent to ${clientEmail}` });
      setOpen(false);
      setClientName(''); setClientEmail(''); setProjectTitle('');
    } catch (err: any) {
      toast({ title: 'Send failed', description: err?.message, variant: 'destructive' });
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">Send Invite</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Send a review invite</DialogTitle></DialogHeader>
        <form onSubmit={send} className="space-y-4">
          <div>
            <Label htmlFor="pname">Project Name</Label>
            <Input id="pname" required placeholder="Nesral" value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="cname">Client Name</Label>
            <Input id="cname" required placeholder="Kirk Larsen" value={clientName} onChange={(e) => setClientName(e.target.value)} className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="cemail">Client email</Label>
            <Input id="cemail" type="email" required placeholder="nesral@gmail.com" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} className="mt-1.5" />
          </div>
          <Button type="submit" disabled={sending} className="w-full bg-violet-600 hover:bg-violet-700 text-white">
            <span className="inline-flex items-center justify-center gap-2">
              {sending ? 'Sending…' : 'Send Invite'}
              <Mail size={16} />
            </span>
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SendReviewInviteModal;
