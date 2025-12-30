'use client';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth, initiateEmailSignUp } from '@/firebase';
import { sendVerificationEmail } from '@/firebase/auth/email-verification';
import { Globe } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { onAuthStateChanged, updateProfile, UserCredential } from 'firebase/auth';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

export default function SignUpPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      // The AuthRedirect component will handle redirection once they navigate away.
    });
    return () => unsubscribe();
  }, [auth, router]);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
        return
    };

     if (!username.trim()) {
      toast({
        variant: 'destructive',
        title: 'Sign Up Failed',
        description: 'Please enter a username.',
      });
      return;
    }

    setIsLoading(true);

    try {
      // initiateEmailSignUp now returns a promise that resolves with UserCredential
      const userCredential = await new Promise<UserCredential>((resolve, reject) => {
        // This is a bit of a trick to handle the non-blocking function
        const unsubscribe = onAuthStateChanged(auth, (user) => {
          if (user && user.email === email) {
            unsubscribe();
            // This assumes the most recent user with this email is the one we just created
            resolve({ user } as UserCredential);
          }
        });
        initiateEmailSignUp(auth, email, password);
        // Add a timeout to reject if sign-up doesn't complete
        setTimeout(() => {
            unsubscribe();
            reject(new Error("Sign up timeout"));
        }, 10000); 
      });
      
      if(userCredential?.user) {
        await updateProfile(userCredential.user, { displayName: username });
        await sendVerificationEmail(userCredential.user);
        setIsSuccess(true);
      } else {
        throw new Error("User object not available after sign up.");
      }
    } catch (err: any) {
       let description = 'An unexpected error occurred. Please try again.';
        if (err.code === 'auth/email-already-in-use') {
            description = 'This email is already in use. Please try logging in.';
        } else if (err.code === 'auth/weak-password') {
            description = 'The password is too weak. Please use at least 6 characters.';
        }
       toast({
        variant: 'destructive',
        title: 'Sign Up Failed',
        description,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
       <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
          <Card className="w-full max-w-sm">
            <CardHeader className="text-center">
              <div className="mb-4 flex justify-center">
                <Globe className="h-12 w-12 text-primary" />
              </div>
              <CardTitle className="text-2xl font-headline">Check Your Email</CardTitle>
            </CardHeader>
            <CardContent>
                <Alert variant="default" className="border-green-500/50 bg-green-500/10 text-green-700 dark:text-green-300 [&>svg]:text-green-500">
                    <AlertTitle>Verification Email Sent!</AlertTitle>
                    <AlertDescription>
                        A verification link has been sent to <strong>{email}</strong>. Please click the link in the email to activate your account.
                        <br/><br/>
                        You can close this tab.
                    </AlertDescription>
                </Alert>
            </CardContent>
            <CardFooter>
                <Button asChild variant="outline" className="w-full">
                    <Link href="/login">Back to Login</Link>
                </Button>
            </CardFooter>
          </Card>
        </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mb-4 flex justify-center">
            <Globe className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-2xl font-headline">Create an Account</CardTitle>
          <CardDescription>
            Join Smart GPS to start earning rewards.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSignUp}>
          <CardContent className="space-y-4">
             <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Your Name"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Creating Account...' : 'Sign Up'}
            </Button>
            <p className="text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-primary">
                Log In
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
