'use client';
import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Landmark, PlusCircle, Trash2, CheckCircle, Clock, MailWarning, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { useAppContext, type Bank } from '@/context/app-context';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

function WiseLinkDialog({ disabled }: { disabled: boolean }) {
  const { addBank, userProfile } = useAppContext();
  const [open, setOpen] = React.useState(false);
  const { toast } = useToast();
  const formRef = React.useRef<HTMLFormElement>(null);
  
  const handleAddAccount = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formRef.current?.checkValidity()) {
      formRef.current?.reportValidity();
      return;
    }
    
    const formData = new FormData(formRef.current!);
    const wiseEmail = formData.get('wiseEmail') as string;

    const newBank: Omit<Bank, 'id' | 'status' | 'userId'> = {
      name: 'Wise Account',
      holderName: userProfile.username,
      number: wiseEmail,
      currency: 'Multi-Currency',
      type: 'Digital',
    };
    
    await addBank(newBank, true);
    
    toast({
        title: 'Wise Account Linked!',
        description: `Your Wise account (${wiseEmail}) is now ready for payouts.`,
    });

    setOpen(false);
    formRef.current?.reset();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full sm:w-auto" disabled={disabled}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Link with Wise
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Link Wise Account</DialogTitle>
          <DialogDescription>
            Enter your Wise account email. Payouts will be sent here.
          </DialogDescription>
        </DialogHeader>
        <form ref={formRef} onSubmit={handleAddAccount} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="wiseEmail">Wise Account Email</Label>
            <Input id="wiseEmail" name="wiseEmail" type="email" placeholder="you@example.com" required />
          </div>
          <Button type="submit" className="w-full">
            Link Wise Account
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PayoneerLinkDialog({ disabled }: { disabled: boolean }) {
  const { addBank, userProfile } = useAppContext();
  const [open, setOpen] = React.useState(false);
  const { toast } = useToast();
  const formRef = React.useRef<HTMLFormElement>(null);
  
  const handleAddAccount = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formRef.current?.checkValidity()) {
      formRef.current?.reportValidity();
      return;
    }
    
    const formData = new FormData(formRef.current!);
    const payoneerEmail = formData.get('payoneerEmail') as string;

    const newBank: Omit<Bank, 'id' | 'status' | 'userId'> = {
      name: 'Payoneer Account',
      holderName: userProfile.username,
      number: payoneerEmail,
      currency: 'Multi-Currency',
      type: 'Digital',
    };
    
    await addBank(newBank, true);
    
    toast({
        title: 'Payoneer Account Linked!',
        description: `Your Payoneer account (${payoneerEmail}) is now ready for payouts.`,
    });

    setOpen(false);
    formRef.current?.reset();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full sm:w-auto" disabled={disabled}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Link with Payoneer
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Link Payoneer Account</DialogTitle>
          <DialogDescription>
            Enter your Payoneer account email to receive earnings.
          </DialogDescription>
        </DialogHeader>
        <form ref={formRef} onSubmit={handleAddAccount} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="payoneerEmail">Payoneer Account Email</Label>
            <Input id="payoneerEmail" name="payoneerEmail" type="email" placeholder="you@example.com" required />
          </div>
          <Button type="submit" className="w-full">
            Link Payoneer Account
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}


export default function BanksPage() {
  const { banks, removeBank, user } = useAppContext();
  const { toast } = useToast();
  const isEmailVerified = !!user?.emailVerified;

  const handleDelete = (id: string) => {
    removeBank(id);
    toast({
      title: 'Payout Account Unlinked',
      description: 'The account has been successfully removed.',
    });
  };

  return (
     <div className="flex flex-col gap-8">
      <h1 className="font-headline text-3xl font-bold tracking-tight text-primary">
        Manage Payout Methods
      </h1>
      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <CardTitle>Linked Accounts</CardTitle>
            <CardDescription>
              To link your Smart GPS app to bank accounts for automated withdrawals/payouts, use specialized fintech payout services with developer APIs. These let users securely enter/link their bank details in your app, then you automate payouts from your accumulated earnings.
            </CardDescription>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap gap-2 w-full sm:w-auto">
            <WiseLinkDialog disabled={!isEmailVerified} />
            <PayoneerLinkDialog disabled={!isEmailVerified} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isEmailVerified && (
             <Alert variant="destructive">
                <MailWarning className="h-4 w-4" />
                <AlertTitle>Email Verification Required</AlertTitle>
                <AlertDescription>
                  You must verify your email address before you can link payout accounts.
                  <Button variant="link" asChild className="p-1 h-auto ml-1">
                    <Link href="/settings/profile">Go to Profile Settings</Link>
                  </Button>
                </AlertDescription>
              </Alert>
          )}
          {banks.map((bank) => (
            <div
              key={bank.id}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-lg border p-4"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                    <Landmark className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <div className='flex items-center flex-wrap gap-2'>
                    <p className="font-semibold">{bank.name}</p>
                    <Badge variant={bank.type === 'Digital' ? 'default' : 'secondary'} className={bank.type === 'Digital' ? 'bg-purple-600 text-white' : ''}>
                      {bank.type}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {bank.number} &middot; {bank.currency}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-end sm:self-center">
                 {bank.status === 'Verified' ? (
                    <Badge variant="default" className="bg-green-100 text-green-700 border-green-200 pointer-events-none dark:bg-green-900/50 dark:text-green-300 dark:border-green-700">
                      <CheckCircle className="mr-1 h-3 w-3"/> Verified
                    </Badge>
                 ) : (
                    <Badge variant="outline" className="text-amber-600 border-amber-300 dark:text-amber-400 dark:border-amber-600">
                        <Clock className="mr-1 h-3 w-3"/> Pending Verification
                    </Badge>
                 )}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" disabled={!isEmailVerified}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently unlink this payout account. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(bank.id)}>
                        Unlink
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
          {banks.length === 0 && (
            <div className="py-8 text-center text-muted-foreground">
              <p>No payout methods linked yet.</p>
              <p className="text-sm">{isEmailVerified ? "Click a button above to link a payout account." : "Please verify your email to link an account."}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
