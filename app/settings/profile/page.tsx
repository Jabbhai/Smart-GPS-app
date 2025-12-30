'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { useAppContext } from '@/context/app-context';
import { useEffect, useState, useRef } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { sendVerificationEmail } from '@/firebase/auth/email-verification';
import { CheckCircle, MailWarning } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

const profileFormSchema = z.object({
  username: z
    .string()
    .min(2, {
      message: 'Username must be at least 2 characters.',
    })
    .max(10, {
      message: 'Username must not be longer than 10 characters.',
    })
    .regex(/^[a-zA-Z0-9]+$/, 'Username can only contain letters and numbers.'),
  email: z.string().email(),
  bio: z.string().max(160).optional(),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function ProfileSettingsPage() {
  const { toast } = useToast();
  const { userProfile, updateUserProfile, isUserLoading, user, updateUserEmail } = useAppContext();
  const [isSendingVerification, setIsSendingVerification] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const isEmailVerified = !!user?.emailVerified;
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      username: '',
      email: '',
      bio: '',
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (userProfile && user) {
      form.reset({
        username: userProfile.username || user.displayName || '',
        email: userProfile.email || user.email || '',
        bio: userProfile.bio || '',
      });
      setAvatarPreview(userProfile.avatarUrl || null);
    }
  }, [userProfile, user, form]);
  
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);


  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setAvatarPreview(dataUrl);
        updateUserProfile({ avatarUrl: dataUrl });
        toast({
            title: "Avatar Updated",
            description: "Your new avatar has been set."
        })
      };
      reader.readAsDataURL(file);
    }
  };


  async function onSubmit(data: ProfileFormValues) {
    const { email, ...profileData } = data;

    updateUserProfile(profileData);

    if (email !== (user?.email || userProfile.email) && user) {
        try {
            await updateUserEmail(email);
            toast({
                title: 'Email Update Requested',
                description: "Your email has been updated. Please check your new email address to verify the change.",
            });
        } catch (error: any) {
             toast({
                variant: 'destructive',
                title: 'Email Update Failed',
                description: error.message || 'Could not update email. You may need to sign in again.',
            });
        }
    } else {
         toast({
            title: 'Profile Updated',
            description: 'Your profile information has been saved.',
        });
    }
  }

  const handleSendVerification = async () => {
    if (!user) return;
    setIsSendingVerification(true);
    try {
      await sendVerificationEmail(user);
      toast({
        title: 'Verification Email Sent',
        description: 'Please check your inbox (and spam folder) to verify your email address.',
      });
      setResendCooldown(30); // Start 30-second cooldown
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/too-many-requests') {
        toast({
          variant: 'destructive',
          title: 'Too Many Requests',
          description: 'You have requested too many verification emails. Please wait a while before trying again.',
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Error Sending Email',
          description: 'Could not send verification email. Please try again later.',
        });
      }
    } finally {
      setIsSendingVerification(false);
    }
  };


  if (isUserLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Profile Settings</CardTitle>
          <CardDescription>Update your personal information.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
            <div className="flex items-center gap-4">
               <Skeleton className="h-20 w-20 rounded-full" />
               <Skeleton className="h-10 w-28" />
            </div>
             <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-4 w-48" />
             </div>
             <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
             </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-20 w-full" />
             </div>
             <Skeleton className="h-10 w-32" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile Settings</CardTitle>
        <CardDescription>Update your personal information.</CardDescription>
      </CardHeader>
      <CardContent>
        {user && !isEmailVerified && (
            <Alert variant="destructive" className="mb-6">
                <MailWarning className="h-4 w-4" />
                <AlertTitle>Verify Your Email Address</AlertTitle>
                <AlertDescription>
                Your email is unverified. Please check your inbox for a verification link to enable all features, including bank withdrawals.
                <Button variant="link" onClick={handleSendVerification} disabled={isSendingVerification || resendCooldown > 0} className="p-0 h-auto ml-1 font-bold disabled:opacity-50">
                    {isSendingVerification 
                        ? "Sending..." 
                        : resendCooldown > 0 
                        ? `Resend in ${resendCooldown}s`
                        : "Resend verification email"
                    }
                </Button>
                </AlertDescription>
            </Alert>
        )}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={avatarPreview || undefined} />
                <AvatarFallback>{form.getValues('username')?.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                Change Photo
              </Button>
              <Input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleAvatarChange}
              />
            </div>
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input placeholder="Your username" {...field} />
                  </FormControl>
                  <FormDescription>
                    This is your public display name. It must be 2-10 characters long.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <div className="flex items-center gap-4">
                    <FormControl>
                      <Input type="email" placeholder="Your email" {...field} />
                    </FormControl>
                    {user && (
                        isEmailVerified ? (
                          <Badge variant="default" className="bg-green-100 text-green-700 border-green-200 pointer-events-none dark:bg-green-900/50 dark:text-green-300 dark:border-green-700 whitespace-nowrap">
                            <CheckCircle className="mr-1 h-3 w-3"/> Verified
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-amber-600 border-amber-300 dark:text-amber-400 dark:border-amber-600 whitespace-nowrap">
                            <MailWarning className="mr-1 h-3 w-3"/> Not Verified
                          </Badge>
                        )
                    )}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bio</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tell us a little bit about yourself"
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit">Save Changes</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
