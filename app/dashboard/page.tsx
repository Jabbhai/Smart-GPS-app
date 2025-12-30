'use client';
import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  DollarSign,
  Globe,
  Signal,
  Users,
  Wifi,
  Shield,
} from 'lucide-react';
import { dataUsage, userStats } from '@/lib/data';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AnalyticsCharts } from './analytics-charts';
import { useAppContext } from '@/context/app-context';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { WithId } from '@/firebase';
import { Transaction } from '@/lib/data';


export default function DashboardPage() {
  const { balance, transactions, isTransactionsLoading } = useAppContext();
  const [isClient, setIsClient] = React.useState(false);
  const totalData = dataUsage.gps + dataUsage.vpn + dataUsage.wifi;

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'default';
      case 'Pending':
        return 'secondary';
      case 'Failed':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const renderTransactionRows = (transactions: WithId<Transaction>[]) => {
    if (isTransactionsLoading) {
      return Array.from({ length: 3 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell>
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-40 mt-1" />
          </TableCell>
          <TableCell className="text-right">
            <Skeleton className="h-5 w-20 ml-auto" />
          </TableCell>
          <TableCell className="hidden md:table-cell">
            <Skeleton className="h-5 w-24" />
          </TableCell>
          <TableCell className="hidden sm:table-cell text-center">
            <Skeleton className="h-6 w-20 mx-auto" />
          </TableCell>
        </TableRow>
      ));
    }

    if (transactions.length === 0) {
        return (
            <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                No transactions yet.
                </TableCell>
            </TableRow>
        )
    }

    return transactions.slice(0, 5).map((transaction) => (
      <TableRow key={transaction.id}>
        <TableCell>
          <div className="font-medium">{transaction.description}</div>
          <div className="font-code text-sm text-muted-foreground hidden sm:block">
            {transaction.id}
          </div>
        </TableCell>
        <TableCell
          className={`text-right font-medium ${
            transaction.amount > 0
              ? 'text-emerald-500'
              : 'text-destructive'
          }`}
        >
          {transaction.amount > 0 ? '+' : ''}
          {transaction.amount.toFixed(2)} {transaction.currency}
        </TableCell>
        <TableCell className="hidden md:table-cell">
          {format(new Date(transaction.date), 'MMM dd, yyyy')}
        </TableCell>
        <TableCell className="hidden sm:table-cell text-center">
          <Badge variant={getStatusVariant(transaction.status) as any}>
            {transaction.status}
          </Badge>
        </TableCell>
      </TableRow>
    ));
  }

  return (
    <div className="flex flex-col gap-8">
       <h1 className="font-headline text-3xl font-bold tracking-tight">
        Dashboard
      </h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {isClient && !isTransactionsLoading ? (
              <div className="text-2xl font-bold text-primary">
                ${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
             ) : <Skeleton className="h-8 w-3/4" />}
            <p className="text-xs text-muted-foreground">
              Live earnings from GPS
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Data Tracked</CardTitle>
            <Signal className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalData.toFixed(1)} GB</div>
            <p className="text-xs text-muted-foreground">
              Across all services
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{userStats.total}</div>
            <p className="text-xs text-muted-foreground">
              +180.1% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Services</CardTitle>
            <div className="flex gap-1 text-muted-foreground">
              <Globe className="h-4 w-4 text-sky-500" />
              <Shield className="h-4 w-4 text-teal-500" />
              <Wifi className="h-4 w-4 text-fuchsia-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3 Active</div>
            <p className="text-xs text-muted-foreground">GPS, VPN, and Wi-Fi</p>
          </CardContent>
        </Card>
      </div>

      <AnalyticsCharts />

      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>
              A list of your recent earnings and withdrawals.
            </CardDescription>
          </div>
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href="/earnings">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="relative w-full overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                  <TableHead className="hidden sm:table-cell text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {renderTransactionRows(transactions)}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
