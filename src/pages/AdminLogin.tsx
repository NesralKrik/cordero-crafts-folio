import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { useAdmin } from '@/hooks/useAdmin';

const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading: roleLoading } = useAdmin();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && isAdmin) navigate('/admin/reviews', { replace: true });
  }, [user, isAdmin, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: `${window.location.origin}/admin/login` },
        });
        if (error) throw error;
        toast({ title: 'Account created', description: 'Now click "Claim admin" to take ownership (only works if no admin exists yet).' });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err: any) {
      toast({ title: 'Error', description: err?.message ?? 'Failed', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const claimAdmin = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('bootstrap-admin');
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast({ title: 'You are now admin', description: 'Redirecting…' });
      setTimeout(() => window.location.assign('/admin/reviews'), 600);
    } catch (err: any) {
      toast({ title: 'Cannot claim admin', description: err?.message ?? 'An admin may already exist.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md glass-card p-8 rounded-xl">
        <Link to="/" className="text-sm text-muted-foreground hover:text-accent">← Back to site</Link>
        <h1 className="text-2xl font-bold mt-4 mb-6">Admin {mode === 'login' ? 'Login' : 'Signup'}</h1>

        {user && !isAdmin && !roleLoading && (
          <div className="mb-6 p-4 rounded-lg border border-border bg-muted/50">
            <p className="text-sm mb-3">You're signed in as <strong>{user.email}</strong> but not yet an admin.</p>
            <Button type="button" onClick={claimAdmin} disabled={loading} className="w-full">
              Claim admin (first-time setup)
            </Button>
            <Button type="button" variant="ghost" className="w-full mt-2" onClick={() => supabase.auth.signOut()}>
              Sign out
            </Button>
          </div>
        )}

        {!user && (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Sign up'}
            </Button>
            <button type="button" className="w-full text-sm text-muted-foreground hover:text-accent" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
              {mode === 'login' ? 'Need an account? Sign up' : 'Have an account? Sign in'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AdminLogin;
