
import React from 'react';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Mail, Loader2, Lock } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAdminLoginForm, AdminLoginFormValues } from '@/hooks/useAdminLoginForm';

interface AdminLoginFormProps {
  onSubmit: (values: AdminLoginFormValues) => Promise<void>;
  isSubmitting: boolean;
  isLoading: boolean;
  error: string | null;
}

const AdminLoginForm: React.FC<AdminLoginFormProps> = ({ 
  onSubmit, 
  isSubmitting,
  isLoading,
  error
}) => {
  const form = useAdminLoginForm();

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <div className="relative">
                <FormControl>
                  <Input
                    placeholder="Admin email"
                    type="email"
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
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <div className="relative">
                <FormControl>
                  <Input
                    placeholder="Password"
                    type="password"
                    {...field}
                    className="pl-10"
                  />
                </FormControl>
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        {error && (
          <Alert variant="destructive" className="mt-4">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <Button 
          type="submit" 
          className="w-full" 
          disabled={isSubmitting || isLoading || !form.formState.isValid}
        >
          {(isSubmitting || isLoading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Sign In as Admin
        </Button>
      </form>
    </Form>
  );
};

export default AdminLoginForm;
