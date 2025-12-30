'use client';
import { type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

const settingsNav = [
  { name: 'Profile', href: '/settings/profile' },
  { name: 'Security', href: '/settings/security' },
  { name: 'Notifications', href: '/settings/notifications' },
  { name: 'Bank', href: '/settings/bank' },
];

export default function SettingsLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          Settings
        </h1>
        <p className="text-muted-foreground">
          Manage your account and app settings.
        </p>
      </div>
      <nav className="flex flex-wrap gap-2 border-b">
        {settingsNav.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              buttonVariants({ variant: 'ghost' }),
              'rounded-b-none border-b-2 border-transparent',
              pathname === item.href
                ? 'border-primary text-primary hover:text-primary'
                : 'text-muted-foreground',
              'justify-start'
            )}
          >
            {item.name}
          </Link>
        ))}
      </nav>
      <div>{children}</div>
    </div>
  );
}
