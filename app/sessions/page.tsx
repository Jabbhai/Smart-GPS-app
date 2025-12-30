'use client';
import { useAppContext } from '@/context/app-context';
import { Card, CardContent } from '@/components/ui/card';
import { Wifi, WifiOff, Users, MapPin, BadgeDollarSign } from 'lucide-react';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

const formatCurrency = (amount: number, currency = 'BTN') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(amount)
    .replace(currency, `${currency} `);
};


export default function SessionsPage() {
  const { recentSessions, isSessionsLoading } = useAppContext();

  if (isSessionsLoading) {
    return (
        <div className="space-y-6">
            <h1 className="font-headline text-3xl font-bold tracking-tight text-primary">
                Smart GPS Session Performance
            </h1>
            <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i}>
                        <div className="p-4 flex items-start justify-between">
                            <div className="flex items-center gap-4">
                                <Skeleton className="h-8 w-8 rounded-full" />
                                <div>
                                    <Skeleton className="h-6 w-40" />
                                    <Skeleton className="h-4 w-20 mt-1" />
                                </div>
                            </div>
                            <Skeleton className="h-8 w-24" />
                        </div>
                        <CardContent className="p-4 space-y-3">
                           <Skeleton className="h-4 w-3/4" />
                           <Skeleton className="h-4 w-1/2" />
                           <Skeleton className="h-4 w-2/3" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
  }

  return (
    <div className="space-y-6">
       <h1 className="font-headline text-3xl font-bold tracking-tight text-primary">
        Smart GPS Session Performance
      </h1>
      <div className="space-y-4">
        {recentSessions.length > 0 ? (
          recentSessions.map((session) => (
            <Card key={session.id} className="overflow-hidden">
              <div className={`p-4 flex items-start justify-between ${session.status === 'Connected' ? 'bg-green-100/50 dark:bg-green-900/30' : 'bg-gray-100/50 dark:bg-gray-800/30'}`}>
                <div className="flex items-center gap-4">
                  {session.status === 'Connected' ? (
                    <Wifi className="h-8 w-8 text-green-500" />
                  ) : (
                    <WifiOff className="h-8 w-8 text-muted-foreground" />
                  )}
                  <div>
                    <p className="font-semibold text-lg">
                      {format(new Date(session.startTime), 'MMM dd, yyyy HH:mm')}
                    </p>
                    <p className={`text-sm font-bold ${session.status === 'Connected' ? 'text-green-600 dark:text-green-400' : 'text-gray-500'}`}>
                      {session.status} Mode
                    </p>
                  </div>
                </div>
                 <p className="font-bold text-2xl text-green-600 dark:text-green-400">{formatCurrency(session.earnings)}</p>
              </div>
              <CardContent className="p-4 space-y-3">
                 <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>
                      Users Detected: <strong>{session.usersDetected}</strong> (Data: {session.users.mobile}, VPN: {session.users.vpn}, WiFi: {session.users.wifi})
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <BadgeDollarSign className="h-4 w-4 text-amber-500" />
                     <span>
                        Location Bonus: <strong className="text-amber-600 dark:text-amber-400">{formatCurrency(session.locationBonus)}</strong>
                        {' '}| Enhancement: <strong className="text-indigo-600 dark:text-indigo-400">{formatCurrency(session.enhancement)}</strong>
                      </span>
                  </div>
                   <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 text-blue-500" />
                    <span>
                      Location: <strong>{session.location}</strong> (±{session.accuracy}m accuracy)
                    </span>
                  </div>
                  {session.duration > 0 && (
                     <p className="text-xs text-muted-foreground pt-2">
                        Duration: {Math.floor(session.duration / 60)} minutes {session.duration % 60} seconds
                      </p>
                  )}
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="text-center py-12">
            <CardContent>
                <p className="text-muted-foreground">No session history yet.</p>
                <p className="text-sm">Start a GPS session to see performance data.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
