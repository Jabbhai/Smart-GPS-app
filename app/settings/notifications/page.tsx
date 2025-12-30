'use client';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAppContext } from '@/context/app-context';
import { Skeleton } from '@/components/ui/skeleton';

export default function NotificationSettingsPage() {
  const { toast } = useToast();
  const { mailSettings, updateMailSettings, isUserLoading } = useAppContext();

  const handleSwitchChange = (key: keyof typeof mailSettings, value: boolean) => {
    // Optimistically update the UI while the backend saves.
    // In a real app, you might handle potential save errors here.
    updateMailSettings({ [key]: value });
  };
  
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Non-blocking updates are already happening, so this is just for user feedback.
    toast({
      title: 'Settings Saved',
      description: 'Your notification preferences have been updated.',
    });
  };

  if (isUserLoading || !mailSettings) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Manage your email notification settings.</CardDescription>
        </CardHeader>
        <CardContent className="max-w-2xl space-y-6">
          {Array.from({ length: 3 }).map((_, i) => (
             <div key={i} className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-1">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-64" />
                </div>
                <Skeleton className="h-6 w-11 rounded-full" />
            </div>
          ))}
          <Skeleton className="h-10 w-32" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Manage your email notification settings.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label htmlFor="marketing-emails" className="font-semibold">
                Marketing emails
              </Label>
              <p className="text-sm text-muted-foreground">
                Receive emails about new products, features, and promotions.
              </p>
            </div>
            <Switch
              id="marketing-emails"
              checked={mailSettings.marketingEmails}
              onCheckedChange={(checked) => handleSwitchChange('marketingEmails', checked)}
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label htmlFor="transaction-emails" className="font-semibold">
                Transaction emails
              </Label>
              <p className="text-sm text-muted-foreground">
                Receive emails for withdrawals and earnings.
              </p>
            </div>
            <Switch
              id="transaction-emails"
              checked={mailSettings.transactionEmails}
              onCheckedChange={(checked) => handleSwitchChange('transactionEmails', checked)}
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label htmlFor="security-emails" className="font-semibold">
                Security emails
              </Label>
              <p className="text-sm text-muted-foreground">
                Receive emails about your account security.
              </p>
            </div>
            <Switch
              id="security-emails"
              checked={mailSettings.securityEmails}
              onCheckedChange={(checked) => handleSwitchChange('securityEmails', checked)}
            />
          </div>
          <Button type="submit">Save Preferences</Button>
        </form>
      </CardContent>
    </Card>
  );
}
