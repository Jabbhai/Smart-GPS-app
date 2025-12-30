'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAppContext } from '@/context/app-context';
import { Send, Banknote, AlertTriangle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const MINIMUM_SEND_AMOUNT = 100;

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

export default function SendPage() {
  const { balance, isTransactionsLoading, sendMoney } = useAppContext();
  const { toast } = useToast();
  const [amount, setAmount] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [isSending, setIsSending] = useState(false);

  const canSend = balance >= MINIMUM_SEND_AMOUNT;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    const sendAmount = parseFloat(amount);

    if (!recipientName || !accountNumber) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please provide recipient name and account number.',
      });
      setIsSending(false);
      return;
    }

    if (!sendAmount || sendAmount <= 0) {
      toast({
        variant: 'destructive',
        title: 'Invalid Amount',
        description: 'Please enter a valid amount to send.',
      });
      setIsSending(false);
      return;
    }
    if (sendAmount > balance) {
      toast({
        variant: 'destructive',
        title: 'Insufficient Funds',
        description: "You don't have enough balance to send that amount.",
      });
      setIsSending(false);
      return;
    }
    if (sendAmount < MINIMUM_SEND_AMOUNT) {
      toast({
        variant: 'destructive',
        title: 'Minimum Amount Not Met',
        description: `The minimum amount to send is ${formatCurrency(
          MINIMUM_SEND_AMOUNT
        )}.`,
      });
      setIsSending(false);
      return;
    }

    try {
      await sendMoney({
        recipientName,
        accountNumber,
        amount: sendAmount,
      });

      toast({
        title: 'Transfer Sent!',
        description: `${formatCurrency(
          sendAmount
        )} has been sent to ${recipientName}.`,
      });

      setAmount('');
      setRecipientName('');
      setAccountNumber('');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Transfer Failed',
        description:
          error.message || 'An unexpected error occurred. Please try again.',
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="text-center">
        <h1 className="font-headline text-3xl font-bold tracking-tight text-primary">
          Send Money
        </h1>
        <p className="text-muted-foreground">
          Directly transfer funds from your earnings.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Balance</CardTitle>
        </CardHeader>
        <CardContent>
          {isTransactionsLoading ? (
            <Skeleton className="h-14 w-60" />
          ) : (
            <p className="font-headline text-5xl font-bold text-green-500">
              {formatCurrency(balance)}
            </p>
          )}
        </CardContent>
      </Card>

      {!isTransactionsLoading && !canSend && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Minimum Balance Required</AlertTitle>
          <AlertDescription>
            You need a balance of at least{' '}
            <strong>{formatCurrency(MINIMUM_SEND_AMOUNT)}</strong> to send
            money.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Transfer Details</CardTitle>
          <CardDescription>
            Enter the recipient's details and the amount to send.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSend}>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="recipientName">Recipient Name</Label>
              <Input
                id="recipientName"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="e.g., John Doe"
                required
                disabled={isSending || !canSend}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="accountNumber">Bank Account Number</Label>
              <Input
                id="accountNumber"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="Enter account number"
                required
                disabled={isSending || !canSend}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (BTN)</Label>
              <div className="relative">
                <Input
                  id="amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={`Minimum ${formatCurrency(MINIMUM_SEND_AMOUNT)}`}
                  required
                  disabled={isSending || !canSend}
                  className="pl-12"
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
                  BTN
                </span>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={
                isSending ||
                !canSend ||
                !amount ||
                !recipientName ||
                !accountNumber
              }
            >
              <Send className="mr-2 h-4 w-4" />
              {isSending ? 'Sending...' : 'Send Transfer'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
