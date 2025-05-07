
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

// Schema for regular user login
export const userLoginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export type UserLoginFormValues = z.infer<typeof userLoginSchema>;

export const useUserLoginForm = () => {
  const form = useForm<UserLoginFormValues>({
    resolver: zodResolver(userLoginSchema),
    defaultValues: {
      email: '',
    },
  });

  return form;
};
