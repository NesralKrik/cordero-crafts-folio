
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import UserLoginForm from '@/components/auth/UserLoginForm';
import AdminLoginForm from '@/components/auth/AdminLoginForm';
import { UserLoginFormValues } from '@/hooks/useUserLoginForm';
import { AdminLoginFormValues, ADMIN_EMAIL, ADMIN_KEY } from '@/hooks/useAdminLoginForm';
import LoadingScreen from '@/components/shared/LoadingScreen';

const Auth: React.FC = () => {
  const { signIn, user, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [adminLoginError, setAdminLoginError] = useState<string | null>(null);

  // Get the intended destination from location state, or default to '/'
  const from = location.state?.from?.pathname || '/';

  useEffect(() => {
    // Redirect to home if already logged in
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  // If still loading authentication state, show loading screen
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Reset errors when switching between login modes
  useEffect(() => {
    setAdminLoginError(null);
  }, [isAdminLogin]);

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
