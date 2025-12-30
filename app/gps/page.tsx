'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Smartphone,
  Shield,
  Wifi,
  Star,
  Globe,
  Square,
  MapPin,
  Lock,
} from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import { Button } from '@/components/ui/button';
import {
  ChartContainer,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import React, { useEffect, useState } from 'react';

const formatCurrency = (amount: number, currency = 'BTN') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  })
    .format(amount)
    .replace('BTN', 'BTN ');
};

const chartConfig = {
  users: {
    label: 'Users',
    color: 'hsl(var(--chart-2))',
  },
} satisfies ChartConfig;

function GpsOn() {
  const {
    toggleGps,
    currentSession,
  } = useAppContext();
  
  const [sessionDuration, setSessionDuration] = useState('0m 0s');

  useEffect(() => {
    if (!currentSession.startTime) return;

    const interval = setInterval(() => {
      const now = new Date();
      const start = new Date(currentSession.startTime!);
      const diffSeconds = Math.floor((now.getTime() - start.getTime()) / 1000);
      const minutes = Math.floor(diffSeconds / 60);
      const seconds = diffSeconds % 60;
      setSessionDuration(`${minutes}m ${seconds}s`);
    }, 1000);

    return () => clearInterval(interval);
  }, [currentSession.startTime]);


  const totalSessionUsers =
    currentSession.users.mobile +
    currentSession.users.wifi +
    currentSession.users.vpn;
  
  const totalSessionEarnings = currentSession.earnings.base + currentSession.earnings.enhancement + currentSession.earnings.locationBonus;


  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-primary/80 via-primary to-purple-600 text-primary-foreground">
        <CardHeader>
          <CardTitle>Passive Income Mode: ON</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-bold">{formatCurrency(totalSessionEarnings)}</p>
          <p className="text-sm opacity-80">Live session earnings from data sharing</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                Live Session Overview
            </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 text-center">
            <div className="rounded-lg bg-secondary p-4">
                <p className="text-xs text-muted-foreground">Session Earnings</p>
                <p className="text-xl font-bold text-green-500">{formatCurrency(totalSessionEarnings)}</p>
            </div>
            <div className="rounded-lg bg-secondary p-4">
                <p className="text-xs text-muted-foreground">Session Duration</p>
                <p className="text-xl font-bold">{sessionDuration}</p>
            </div>
            <div className="rounded-lg bg-secondary p-4 col-span-2">
                <p className="text-xs text-muted-foreground">Anonymized Data Points Collected</p>
                <p className="text-xl font-bold">{totalSessionUsers}</p>
            </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-blue-500" />
              Active Location
            </CardTitle>
             <Badge variant="default" className="bg-green-600 text-white">
              GPS-CONNECTED
            </Badge>
          </div>
           {currentSession.location && (
            <div className="flex items-center gap-2 pt-2 text-sm text-muted-foreground">
              <span>
                Location: <strong>{currentSession.location.name}</strong> (±{currentSession.location.accuracy}m)
              </span>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          {currentSession.location &&
            <Card className="bg-amber-100/60 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700">
                <CardContent className="p-3 text-center text-sm font-medium text-amber-800 dark:text-amber-300">
                <Star className="mr-2 inline h-4 w-4" />
                Location Bonus: +{formatCurrency(currentSession.earnings.locationBonus)} ({(currentSession.location.bonus * 100)}% for {currentSession.location.name})
                </CardContent>
            </Card>
          }
          <Card className="bg-indigo-100/60 dark:bg-indigo-900/30 border-indigo-300 dark:border-indigo-700">
            <CardContent className="p-3 text-center text-sm font-medium text-indigo-800 dark:text-indigo-300">
              <Wifi className="mr-2 inline h-4 w-4" />
              Connected Mode Bonus: +{formatCurrency(currentSession.earnings.enhancement)} (40% cellular enhancement)
            </CardContent>
          </Card>
           <Card className="bg-secondary">
            <CardContent className="p-3 flex items-center gap-3 text-sm text-muted-foreground">
              <Lock className="h-5 w-5" />
              <span>Your privacy is protected. All location and network data is fully anonymized before being shared.</span>
            </CardContent>
          </Card>
        </CardContent>
      </Card>


      <Button
        size="lg"
        variant="destructive"
        className="w-full"
        onClick={toggleGps}
      >
        <Square className="mr-2 h-4 w-4" />
        Stop Sharing & End Session
      </Button>
    </div>
  );
}

function GpsOff() {
  const { toggleGps } = useAppContext();
  return (
    <div className="flex h-full flex-col items-center justify-center space-y-4 text-center">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-center gap-2 font-headline text-primary">
            <Globe className="h-8 w-8" />
            Start Passive Income
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center space-y-4 text-center">
          <p className="text-muted-foreground">
            Start sharing anonymized location data in the background to earn rewards.
          </p>
          <Button size="lg" onClick={toggleGps} className="bg-primary hover:bg-primary/90 text-primary-foreground">
            Start Earning
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function GpsPage() {
  const { isGpsOn } = useAppContext();
  return isGpsOn ? <GpsOn /> : <GpsOff />;
}
