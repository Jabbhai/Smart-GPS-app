'use client';
import { useUser } from '@/firebase';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { Skeleton } from '../ui/skeleton';

const publicPaths = ['/login', '/signup'];
const unverifiedAllowedPaths = ['/settings/profile', ...publicPaths];

export function AuthRedirect({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isUserLoading) return; 

    // This handles the user returning from the email verification link.
    // Firebase automatically signs them in, but we need to force a reload
    // of the user object to get the latest emailVerified status.
    if (user && !user.emailVerified) {
        user.reload().then(() => {
            // After reloading, if the user is now verified and on an unallowed page,
            // the logic below will trigger the redirect to the dashboard.
            // If they are still not verified, they will be correctly restricted.
        });
    }


    const isPublicPath = publicPaths.includes(pathname);
    const isAllowedForUnverified = unverifiedAllowedPaths.some(p => pathname.startsWith(p));

    if (!user) {
      // If no user, redirect to login unless it's a public path
      if (!isPublicPath) {
        router.replace('/login');
      }
    } else {
        if (isPublicPath) {
            // If user is logged in, redirect from public paths to dashboard
            router.replace('/dashboard');
        } else if (!user.emailVerified && !isAllowedForUnverified) {
            // If user is logged in but not verified, and not on an allowed page, redirect to profile to verify.
            router.replace('/settings/profile');
        }
    }
  }, [user, isUserLoading, router, pathname]);

  if (isUserLoading) {
    // Show a loading skeleton for the whole page while checking auth
    return (
        <div className="h-screen w-screen flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <Skeleton className="h-16 w-16 rounded-full" />
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-64" />
            </div>
        </div>
    );
  }

  // Prevent rendering children on paths that cause redirects to avoid flickering
  if (!user && !publicPaths.includes(pathname)) {
      return null;
  }
  
  if (user && publicPaths.includes(pathname)) {
      return null;
  }

  if (user && !user.emailVerified && !unverifiedAllowedPaths.some(p => pathname.startsWith(p))) {
      return null;
  }

  return <>{children}</>;
}
