'use client';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Check, Crown, Star, X } from 'lucide-react';

const freeFeatures = [
  { text: 'Standard withdrawal fees', included: true },
  { text: 'Standard withdrawal limits', included: true },
  { text: 'Basic analytics', included: true },
  { text: 'Contains ads', included: false },
];

const premiumFeatures = [
  { text: '50% lower transaction fees', included: true },
  { text: '10x higher withdrawal limits', included: true },
  { text: 'Advanced analytics & forecasts', included: true },
  { text: 'Ad-free experience', included: true },
  { text: 'Priority support', included: true },
];

export default function PremiumPage() {
  const { toast } = useToast();

  const handleUpgrade = () => {
    // In a real app, this would trigger a payment flow (e.g., with Stripe, RevenueCat)
    toast({
      title: 'Upgrade Successful!',
      description: "Welcome to Premium! You've unlocked all features.",
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="text-center">
        <Crown className="mx-auto h-12 w-12 text-amber-500" />
        <h1 className="mt-4 font-headline text-3xl font-bold tracking-tight text-primary">
          Go Premium
        </h1>
        <p className="mt-2 max-w-2xl mx-auto text-muted-foreground">
          Unlock the full potential of your earnings with lower fees, higher
          limits, and powerful analytics.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
        {/* Free Plan Card */}
        <Card className="flex flex-col">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Free</CardTitle>
            <CardDescription>
              For getting started with GPS earnings.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow space-y-4">
            <p className="text-center text-3xl font-bold">$0/mo</p>
            <ul className="space-y-3 text-sm">
              {freeFeatures.map((feature, i) => (
                <li key={i} className="flex items-center gap-3">
                  {feature.included ? (
                    <Check className="h-5 w-5 flex-shrink-0 text-green-500" />
                  ) : (
                    <X className="h-5 w-5 flex-shrink-0 text-destructive" />
                  )}
                  <span className="text-muted-foreground">{feature.text}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full" disabled>
              Your Current Plan
            </Button>
          </CardFooter>
        </Card>

        {/* Premium Plan Card */}
        <Card className="relative flex flex-col border-2 border-primary shadow-lg">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-xs font-semibold text-primary-foreground">
            MOST POPULAR
          </div>
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2 text-2xl text-primary">
              <Star className="h-6 w-6" /> Premium
            </CardTitle>
            <CardDescription>
              Maximize your earnings and insights.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow space-y-4">
            <p className="text-center">
              <span className="text-3xl font-bold">$9.99</span>
              <span className="text-muted-foreground">/mo</span>
            </p>
            <ul className="space-y-3 text-sm">
              {premiumFeatures.map((feature, i) => (
                <li key={i} className="flex items-center gap-3">
                  <Check className="h-5 w-5 flex-shrink-0 text-green-500" />
                  <span className="text-foreground">{feature.text}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            <Button className="w-full" onClick={handleUpgrade}>
              Upgrade to Premium
            </Button>
          </CardFooter>
        </Card>
      </div>
       <p className="text-center text-xs text-muted-foreground">
          This is a simulation. Clicking 'Upgrade' will not result in a real charge.
          In a real application, this would integrate with a payment provider like Stripe or RevenueCat.
        </p>
    </div>
  );
}
