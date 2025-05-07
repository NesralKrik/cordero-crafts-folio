
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

// Admin credentials
const ADMIN_EMAIL = 'kirklarsenc@gmail.com';
const ADMIN_KEY = 'P@ssw0rd!2305_Xx7#zQr9*b$LmN';

// Schema for admin login
export const adminLoginSchema = z.object({
  email: z.literal(ADMIN_EMAIL, {
    errorMap: () => ({ message: 'Invalid admin email' })
  }),
  // Allow empty string initially
  adminKey: z.string()
    .refine(value => value === ADMIN_KEY || value === '', {
      message: 'Invalid admin key'
    }),
});

export type AdminLoginFormValues = z.infer<typeof adminLoginSchema>;

export const useAdminLoginForm = () => {
  const form = useForm<AdminLoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: ADMIN_EMAIL,
      // Allow empty string initially
      adminKey: '',
    },
  });

  return form;
};

// Export constants for use in components
export { ADMIN_EMAIL, ADMIN_KEY };
