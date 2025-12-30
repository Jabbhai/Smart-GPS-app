'use client';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAppContext } from '@/context/app-context';
import { Banknote, Landmark, AlertTriangle, Info } from 'lucide-react';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const MINIMUM_PAYOUT = 500;

const formatCurrency = (amount: number, currency = 'BTN') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(amount)
    .replace('BTN', 'BTN ');
};


export default function WithdrawPage() {
  const { balance, totalGpsEarned, totalWithdrawn, addTransaction, banks, user, isUserLoading } = useAppContext();
  const { toast } = useToast();
  const [amount, setAmount] = useState('');
  const [selectedBank, setSelectedBank] = useState<string | undefined>(undefined);
  const [isClient, setIsClient] = useState(false);
  const isEmailVerified = !!user?.emailVerified;
  const isBalanceSufficient = balance >= MINIMUM_PAYOUT;
  const canWithdraw = isEmailVerified && isBalanceSufficient;

  useEffect(() => {
    setIsClient(true);
  }, []);

  const verifiedBanks = banks.filter(b => b.status === 'Verified');

  const btnToUsd = 0.012;
  const btnToEur = 0.011;
  const btnToInr = 1.0;

  const balanceUsd = balance * btnToUsd;
  const balanceEur = balance * btnToEur;
  const balanceInr = balance * btnToInr;

  const handleWithdrawal = (e: React.FormEvent) => {
    e.preventDefault();
    const withdrawAmount = parseFloat(amount);
    
    if (!selectedBank) {
       toast({
        variant: 'destructive',
        title: 'No Bank Selected',
        description: 'Please select a verified payout account.',
      });
      return;
    }
    
    if (!withdrawAmount || withdrawAmount <= 0) {
      toast({
        variant: 'destructive',
        title: 'Invalid Amount',
        description: 'Please enter a valid amount to withdraw.',
      });
      return;
    }
    if (withdrawAmount > balance) {
      toast({
        variant: 'destructive',
        title: 'Insufficient Funds',
        description: "You don't have enough balance to withdraw that amount.",
      });
      return;
    }
     if (withdrawAmount < MINIMUM_PAYOUT) {
        toast({
            variant: 'destructive',
            title: 'Minimum Payout Not Met',
            description: `The minimum withdrawal amount is ${formatCurrency(MINIMUM_PAYOUT)}.`,
        });
        return;
    }
    
    const bankDetails = banks.find(b => b.id === selectedBank);

    addTransaction({
        description: `Withdrawal to ${bankDetails?.name || 'Bank'}`,
        amount: -withdrawAmount,
        currency: 'BTN',
    });

    toast({
      title: 'Withdrawal Processing',
      description: `Your withdrawal of ${formatCurrency(withdrawAmount)} to ${bankDetails?.name} (${bankDetails?.number}) is being processed.`,
    });
    setAmount('');
  };
  
  useEffect(() => {
    if (verifiedBanks.length > 0 && !selectedBank) {
      setSelectedBank(verifiedBanks[0].id);
    }
  }, [verifiedBanks, selectedBank]);


  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="text-center">
        <h1 className="font-headline text-3xl font-bold tracking-tight">Withdraw Funds</h1>
        <p className="text-muted-foreground">Transfer your GPS earnings to a linked payout account.</p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Available Balance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {(isClient && !isUserLoading) ? (
            <p className="font-headline text-5xl font-bold text-green-500">
              {formatCurrency(balance)}
            </p>
          ) : <Skeleton className="h-14 w-60" />}
            
            <div className="w-full rounded-lg bg-secondary p-3 text-sm text-secondary-foreground">
                <p className="font-semibold">Live Exchange Rates (Approximate):</p>
                <p>
                USD: ${balanceUsd.toFixed(2)} &bull; EUR: €{balanceEur.toFixed(2)} &bull; INR: ₹{balanceInr.toFixed(2)}
                </p>
            </div>
             <div className="w-full space-y-2 pt-4 text-sm">
                <div className="flex justify-between">
                <span className="text-muted-foreground">Total GPS Earned:</span>
                <span className="font-medium text-green-600 dark:text-green-400">{formatCurrency(totalGpsEarned)}</span>
                </div>
                <div className="flex justify-between">
                <span className="text-muted-foreground">Total Withdrawn:</span>
                <span className="font-medium text-red-500">{formatCurrency(totalWithdrawn)}</span>
                </div>
            </div>
        </CardContent>
      </Card>
      
       {(!isUserLoading && !canWithdraw) && (
             <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Withdrawal Requirements Not Met</AlertTitle>
                <AlertDescription>
                  {!isEmailVerified && (
                    <div>You must verify your email address. <Button variant="link" asChild className="p-1 h-auto"><Link href="/settings/profile">Verify Email</Link></Button></div>
                  )}
                  {!isBalanceSufficient && (
                    <div>You must have a minimum balance of <strong>{formatCurrency(MINIMUM_PAYOUT)}</strong> to withdraw. Your current balance is {formatCurrency(balance)}.</div>
                  )}
                </AlertDescription>
              </Alert>
        )}

      <Card>
        <CardHeader>
            <CardTitle>Create a Withdrawal Request</CardTitle>
            <CardDescription>Select a verified payout account and enter the amount you wish to withdraw.</CardDescription>
        </CardHeader>
        <CardContent>
            <Alert variant="default" className="mb-6">
                <Info className="h-4 w-4" />
                <AlertTitle>How Payouts Work</AlertTitle>
                <AlertDescription>
                This app cannot connect directly to banks for security reasons. Instead, we use specialized fintech payout services (like Payoneer or Wise) to securely transfer your earnings to your linked bank account. This is the standard practice for global earning apps.
                </AlertDescription>
            </Alert>
            <form onSubmit={handleWithdrawal} className="space-y-6">
                <div className="space-y-2">
                    <Label>Withdraw to</Label>
                    <Select value={selectedBank} onValueChange={setSelectedBank} disabled={verifiedBanks.length === 0 || !canWithdraw}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a verified payout account" />
                        </SelectTrigger>
                        <SelectContent>
                            {verifiedBanks.length > 0 ? (
                                verifiedBanks.map(bank => (
                                    <SelectItem key={bank.id} value={bank.id}>
                                      <div className="flex items-center gap-2">
                                        <Landmark className="h-4 w-4 text-muted-foreground" />
                                        <span>{bank.name} ({bank.number})</span>
                                      </div>
                                    </SelectItem>
                                ))
                            ) : (
                                <div className="p-4 text-center text-sm text-muted-foreground">
                                    You have no verified accounts.
                                </div>
                            )}
                        </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                        Only verified accounts are available for withdrawal. <Link href="/banks" className="text-primary underline">Manage payout methods</Link>.
                    </p>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="amount">Amount (BTN)</Label>
                    <div className="relative">
                      <Input 
                          id="amount" 
                          type="number"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          placeholder={`Minimum ${formatCurrency(MINIMUM_PAYOUT)}`}
                          required
                          disabled={verifiedBanks.length === 0 || !selectedBank || !canWithdraw}
                          className="pl-12"
                      />
                       <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">BTN</span>
                    </div>
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={verifiedBanks.length === 0 || !selectedBank || !amount || !canWithdraw || parseFloat(amount) < MINIMUM_PAYOUT}>
                    <Banknote className="mr-2 h-4 w-4" />
                    Review & Withdraw
                </Button>
            </form>
        </CardContent>
      </Card>
    </div>
  );
}
