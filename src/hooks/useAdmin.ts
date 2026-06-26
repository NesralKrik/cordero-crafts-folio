import { isEditableEnv } from '@/lib/editClient';

// Admin controls are gated by environment (Lovable preview / localhost only),
// not by Supabase roles. The user_roles table has been removed; review
// approval is done directly in the database via the `reviews.status` column.
export const useAdmin = () => {
  return { isAdmin: isEditableEnv, loading: false, user: null as null };
};
