
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import UserLoginForm from '@/components/auth/UserLoginForm';
import AdminLoginForm from '@/components/auth/AdminLoginForm';
import { UserLoginFormValues } from '@/hooks/useUserLoginForm';
import { AdminLoginFormValues } from '@/hooks/useAdminLoginForm';
import LoadingScreen from '@/components/shared/LoadingScreen';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const Auth: React.FC = () => {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [adminLoginError, setAdminLoginError] = useState<string | null>(null);
  const { toast } = useToast();

  // Get the intended destination from location state, or default to '/'
  const from = location.state?.from?.pathname || '/';

  // Reset errors when switching between login modes
  useEffect(() => {
    setAdminLoginError(null);
  }, [isAdminLogin]);

  // Redirect to home if already logged in
  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  // If still loading authentication state, show loading screen
  if (isLoading) {
    return <LoadingScreen />;
  }

  const onUserSubmit = async (values: UserLoginFormValues) => {
    setIsSubmitting(true);
    try {
      const siteUrl = window.location.origin;
      
      const { error } = await supabase.auth.signInWithOtp({
        email: values.email,
        options: {
          emailRedirectTo: siteUrl,
        }
      });
      
      if (error) {
        throw error;
      }
      
      toast({
        title: "Check your email",
        description: "We've sent you a magic link to sign in.",
      });
    } catch (error: any) {
      console.error("Login error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to sign in. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const onAdminSubmit = async (values: AdminLoginFormValues) => {
    setIsSubmitting(true);
    setAdminLoginError(null);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });
      
      if (error) {
        throw error;
      }
      
      // Verify the user has admin role
      if (data.user) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();
        
        if (profileError || !profile || profile.role !== 'admin') {
          await supabase.auth.signOut();
          setAdminLoginError("Access denied. Admin privileges required.");
          return;
        }
        
        toast({
          title: "Welcome back, Admin",
          description: "You have been signed in successfully.",
        });
      }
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
            <AdminLoginForm 
              onSubmit={onAdminSubmit}
              isSubmitting={isSubmitting}
              isLoading={isLoading}
              error={adminLoginError}
            />
          ) : (
            <UserLoginForm 
              onSubmit={onUserSubmit}
              isSubmitting={isSubmitting}
              isLoading={isLoading}
            />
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
