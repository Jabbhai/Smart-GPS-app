'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  DollarSign,
  Home,
  BarChartHorizontalBig,
  Settings,
  Globe,
  Landmark,
  PieChart,
  List,
  HeartPulse,
  Crown,
  Send,
} from 'lucide-react';
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
} from '@/components/ui/sidebar';

const menuItems = [
  { href: '/dashboard', label: 'Dashboard', icon: Home },
  { href: '/gps', label: 'GPS', icon: Globe },
  { href: '/sessions', label: 'Sessions', icon: List },
  { href: '/earnings', label: 'Earnings', icon: DollarSign },
  { href: '/send', label: 'Send', icon: Send },
  { href: '/banks', label: 'Banks', icon: Landmark },
  { href: '/analytics', label: 'Analytics', icon: PieChart },
  { href: '/graphs', label: 'Graphs', icon: BarChartHorizontalBig },
  { href: '/plant-doctor', label: 'Plant Doctor', icon: HeartPulse },
  { href: '/premium', label: 'Go Premium', icon: Crown },
  { href: '/settings', label: 'Settings', icon: Settings },
];

function Logo() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5">
      <Globe className="h-8 w-8 text-primary" />
      <h1 className="font-headline text-lg font-bold text-foreground">
        Smart GPS
      </h1>
    </Link>
  );
}

export function AppSidebar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      <SidebarHeader>
        <Logo />
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.label}>
              <Link href={item.href}>
                <SidebarMenuButton
                  isActive={isActive(item.href)}
                  tooltip={{ children: item.label, side: 'right' }}
                >
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </>
  );
}
