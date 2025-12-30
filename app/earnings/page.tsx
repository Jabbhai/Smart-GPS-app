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
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { DollarSign } from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { WithId } from '@/firebase';
import { Transaction } from '@/lib/data';

export default function EarningsPage() {
  const { balance, transactions, isTransactionsLoading } = useAppContext();
  const [isClient, setIsClient] = React.useState(false);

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
  
  const hasWithdrawals = transactions.some(t => t.amount < 0);

  const renderTransactionRows = (transactions: WithId<Transaction>[]) => {
     if (isTransactionsLoading) {
      return Array.from({ length: 5 }).map((_, i) => (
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
                No transactions yet. Start a GPS session to begin earning.
                </TableCell>
            </TableRow>
        )
    }

    return transactions.map((transaction) => (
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
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight">
                Earnings
            </h1>
            <p className="text-muted-foreground">
                View your transaction history and withdraw funds.
            </p>
        </div>
        <Button asChild className="w-full sm:w-auto">
            <Link href="/withdraw">Withdraw Funds</Link>
        </Button>
      </div>

       <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isClient && !isTransactionsLoading ? (
              <div className="text-2xl font-bold">
                ${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            ): <Skeleton className="h-8 w-1/2" />}
            <p className="text-xs text-muted-foreground">
              Live earnings from GPS
            </p>
          </CardContent>
        </Card>
      
      {!isTransactionsLoading && hasWithdrawals && (
        <Card>
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>
              A complete list of your earnings and withdrawals.
            </CardDescription>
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
      )}
    </div>
  );
}
