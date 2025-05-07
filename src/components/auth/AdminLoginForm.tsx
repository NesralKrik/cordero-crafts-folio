
import React from 'react';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Mail, Loader2, Key } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAdminLoginForm, AdminLoginFormValues, ADMIN_KEY, ADMIN_EMAIL } from '@/hooks/useAdminLoginForm';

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
                    {...field}
                    value={ADMIN_EMAIL}
                    readOnly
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
          name="adminKey"
          render={({ field }) => (
            <FormItem>
              <div className="relative">
                <FormControl>
                  <Input
                    placeholder="Admin Key"
                    type="password"
                    {...field}
                    className="pl-10"
                  />
                </FormControl>
                <Key className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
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
          disabled={
            isSubmitting || 
            isLoading || 
            form.formState.isSubmitting || 
            !form.formState.isValid ||
            form.getValues('adminKey') !== ADMIN_KEY
          }
        >
          {(isSubmitting || isLoading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Continue with Email
        </Button>
      </form>
    </Form>
  );
};

export default AdminLoginForm;
