
import React from 'react';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Mail, Loader2 } from 'lucide-react';
import { useUserLoginForm, UserLoginFormValues } from '@/hooks/useUserLoginForm';

interface UserLoginFormProps {
  onSubmit: (values: UserLoginFormValues) => Promise<void>;
  isSubmitting: boolean;
  isLoading: boolean;
}

const UserLoginForm: React.FC<UserLoginFormProps> = ({ 
  onSubmit, 
  isSubmitting,
  isLoading
}) => {
  const form = useUserLoginForm();

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <div className="relative">
                <FormControl>
                  <Input
                    placeholder="Email"
                    {...field}
                    className="pl-10"
                  />
                </FormControl>
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button 
          type="submit" 
          className="w-full" 
          disabled={isSubmitting || isLoading || form.formState.isSubmitting}
        >
          {(isSubmitting || isLoading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Continue with Email
        </Button>
      </form>
    </Form>
  );
};

export default UserLoginForm;
