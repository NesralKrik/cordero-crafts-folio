import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Loader2, Key } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const ADMIN_EMAIL = 'kirklarsenc@gmail.com';
const ADMIN_KEY = 'P@ssw0rd!2305_Xx7#zQr9*b$LmN';

// Schema for regular user login
const userLoginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

// Updated schema for admin login that allows empty string during form input
// but validates against the correct value before submission
const adminLoginSchema = z.object({
  email: z.literal(ADMIN_EMAIL, {
    errorMap: () => ({ message: 'Invalid admin email' })
  }),
  // Changed from literal to string with refinement to allow empty string initially
  adminKey: z.string()
    .refine(value => value === ADMIN_KEY || value === '', {
      message: 'Invalid admin key'
    }),
});

type UserLoginFormValues = z.infer<typeof userLoginSchema>;
type AdminLoginFormValues = z.infer<typeof adminLoginSchema>;

const Auth: React.FC = () => {
  const { signIn, user, isLoading } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [adminLoginError, setAdminLoginError] = useState<string | null>(null);

  // Form for regular users
  const userForm = useForm<UserLoginFormValues>({
    resolver: zodResolver(userLoginSchema),
    defaultValues: {
      email: '',
    },
  });

  // Form for admin users with both email and admin key
  const adminForm = useForm<AdminLoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: ADMIN_EMAIL,
      // Allow empty string initially
      adminKey: '',
    },
  });

  useEffect(() => {
    // Redirect to home if already logged in
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  // Reset errors when switching between login modes
  useEffect(() => {
    setAdminLoginError(null);
    if (isAdminLogin) {
      adminForm.reset({ email: ADMIN_EMAIL, adminKey: '' });
    } else {
      userForm.reset({ email: '' });
    }
  }, [isAdminLogin, adminForm, userForm]);

  const onUserSubmit = async (values: UserLoginFormValues) => {
    setIsSubmitting(true);
    try {
      await signIn(values.email);
    } catch (error: any) {
      console.error("Login error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onAdminSubmit = async (values: AdminLoginFormValues) => {
    setIsSubmitting(true);
    try {
      // Additional validation just to be sure
      if (values.email !== ADMIN_EMAIL) {
        setAdminLoginError("Invalid admin email");
        return;
      }
      
      if (values.adminKey !== ADMIN_KEY) {
        setAdminLoginError("Invalid admin key");
        return;
      }
      
      // If both validations pass, proceed with sign-in
      await signIn(values.email);
    } catch (error: any) {
      console.error("Admin login error:", error);
      setAdminLoginError(error.message || "Failed to login as admin");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-background">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Welcome</CardTitle>
          <CardDescription>
            {isAdminLogin 
              ? "Enter admin credentials to continue" 
              : "Enter your email to access the portfolio"
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isAdminLogin ? (
            <Form {...adminForm}>
              <form onSubmit={adminForm.handleSubmit(onAdminSubmit)} className="space-y-4">
                <FormField
                  control={adminForm.control}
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
                  control={adminForm.control}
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
                {adminLoginError && (
                  <Alert variant="destructive" className="mt-4">
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{adminLoginError}</AlertDescription>
                  </Alert>
                )}
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={
                    isSubmitting || 
                    isLoading || 
                    adminForm.formState.isSubmitting || 
                    !adminForm.formState.isValid ||
                    adminForm.getValues('adminKey') !== ADMIN_KEY
                  }
                >
                  {(isSubmitting || isLoading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Continue with Email
                </Button>
              </form>
            </Form>
          ) : (
            <Form {...userForm}>
              <form onSubmit={userForm.handleSubmit(onUserSubmit)} className="space-y-6">
                <FormField
                  control={userForm.control}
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
                  disabled={isSubmitting || isLoading || userForm.formState.isSubmitting}
                >
                  {(isSubmitting || isLoading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Continue with Email
                </Button>
              </form>
            </Form>
          )}
        </CardContent>
        <CardFooter className="flex justify-center border-t pt-4">
          <Button 
            variant="link" 
            onClick={() => setIsAdminLogin(!isAdminLogin)}
          >
            {isAdminLogin ? "Login as Viewer" : "Login as Admin"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Auth;
