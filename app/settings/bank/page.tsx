'use client';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAppContext } from '@/context/app-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Landmark } from 'lucide-react';
import Link from 'next/link';

export default function BankSettingsPage() {
  const { toast } = useToast();
  const { banks, bankSettings, updateBankSettings, isUserLoading } = useAppContext();
  
  const verifiedBanks = banks.filter(b => b.status === 'Verified');

  const handleSelectionChange = (bankId: string) => {
    updateBankSettings({ preferredBank: bankId });
    toast({
      title: 'Preferred Bank Updated',
      description: 'Your preferred bank for withdrawals has been set.',
    });
  };

  if (isUserLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Bank Settings</CardTitle>
          <CardDescription>Manage your withdrawal preferences.</CardDescription>
        </CardHeader>
        <CardContent className="max-w-2xl space-y-6">
           <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-4 w-64" />
            </div>
          <Skeleton className="h-10 w-32" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Bank Settings</CardTitle>
        <CardDescription>Select your default bank account for withdrawals.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="max-w-md space-y-4">
            <Select 
                onValueChange={handleSelectionChange} 
                defaultValue={bankSettings.preferredBank || undefined}
                disabled={verifiedBanks.length === 0}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Select a preferred bank..." />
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
                            You have no verified banks.
                        </div>
                    )}
                </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
                Only verified accounts can be set as preferred. <Link href="/banks" className="text-primary underline">Link a new account</Link>.
            </p>
        </div>
      </CardContent>
    </Card>
  );
}
