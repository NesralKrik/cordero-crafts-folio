import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User } from '@supabase/supabase-js';

export const useAdmin = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const refreshRole = async (u: User | null) => {
      if (!u) {
        if (mounted) { setIsAdmin(false); setLoading(false); }
        return;
      }
      const { data } = await supabase
        .from('user_roles')
        .select('id')
        .eq('user_id', u.id)
        .eq('role', 'admin')
        .maybeSingle();
      if (mounted) { setIsAdmin(!!data); setLoading(false); }
    };

    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      setUser(session?.user ?? null);
      // defer to avoid recursive Supabase calls inside the callback
      setTimeout(() => refreshRole(session?.user ?? null), 0);
    });

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      refreshRole(data.session?.user ?? null);
    });

    return () => { mounted = false; sub.subscription.unsubscribe(); };
  }, []);

  return { user, isAdmin, loading };
};
