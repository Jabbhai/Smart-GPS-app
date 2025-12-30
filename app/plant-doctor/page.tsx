'use client';

import { useState, type FormEvent } from 'react';
import {
  diagnosePlant,
  type DiagnosePlantOutput,
} from '@/ai/flows/diagnose-plant-flow';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { HeartPulse, Leaf, Sparkles, AlertCircle, CheckCircle } from 'lucide-react';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';

export default function PlantDoctorPage() {
  const [photo, setPhoto] = useState<File | null>(null);
  const [description, setDescription] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState<DiagnosePlantOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!photo || !description) {
      setError('Please provide both a photo and a description.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setDiagnosis(null);

    try {
      const photoDataUri = await fileToDataUri(photo);
      const result = await diagnosePlant({
        photoDataUri,
        description,
      });
      setDiagnosis(result);
    } catch (e) {
      setError('An error occurred during diagnosis. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleReset = () => {
    setPhoto(null);
    setDescription('');
    setPhotoPreview(null);
    setDiagnosis(null);
    setIsLoading(false);
    setError(null);
  };


  return (
    <div className="flex flex-col gap-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight text-primary flex items-center gap-2">
            <HeartPulse className="h-8 w-8" />
            Plant Doctor
          </h1>
          <p className="text-muted-foreground">
            Get an AI-powered diagnosis for your plants.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Submit for Diagnosis</CardTitle>
            <CardDescription>
              Upload a clear photo of the plant and describe the issue.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="plant-photo">Plant Photo</Label>
                <Input
                  id="plant-photo"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={isLoading}
                />
              </div>
              {photoPreview && (
                <div className="flex justify-center">
                  <Image
                    src={photoPreview}
                    alt="Plant preview"
                    width={200}
                    height={200}
                    className="rounded-lg object-cover"
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="e.g., 'The leaves are turning yellow and have brown spots.'"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={handleReset} disabled={isLoading}>Reset</Button>
                <Button type="submit" disabled={isLoading || !photo || !description}>
                {isLoading ? (
                  <>
                    <Sparkles className="mr-2 h-4 w-4 animate-spin" />
                    Diagnosing...
                  </>
                ) : (
                  'Get Diagnosis'
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI Diagnosis</CardTitle>
            <CardDescription>The analysis of your plant will appear here.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
                <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-center text-sm text-destructive">
                    <AlertCircle className="inline-block h-5 w-5 mr-2" />
                    {error}
                </div>
            )}
            {isLoading && (
              <div className="space-y-4">
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="pt-4 space-y-2">
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-16 w-full" />
                </div>
              </div>
            )}
            {diagnosis ? (
              <div className="space-y-4">
                {diagnosis.identification.isPlant ? (
                    <div>
                        <h3 className="font-semibold text-lg flex items-center gap-2">
                            <Leaf className="h-5 w-5 text-green-500" />
                            Plant Identification
                        </h3>
                        <p className="text-muted-foreground">
                            <span className="font-medium text-foreground">{diagnosis.identification.commonName}</span>
                            <span className="italic"> ({diagnosis.identification.latinName})</span>
                        </p>
                    </div>
                ) : (
                    <div className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-4 text-center text-sm text-amber-700 dark:text-amber-300">
                        <AlertCircle className="inline-block h-5 w-5 mr-2" />
                        This does not appear to be a plant.
                    </div>
                )}

                {diagnosis.identification.isPlant && (
                    <div>
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                        {diagnosis.diagnosis.isHealthy ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                            <AlertCircle className="h-5 w-5 text-amber-500" />
                        )}
                        Health Status
                    </h3>
                    <p className={`font-semibold ${diagnosis.diagnosis.isHealthy ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'}`}>
                        {diagnosis.diagnosis.isHealthy ? "Healthy" : "Potential Issue Detected"}
                    </p>
                    <p className="text-muted-foreground mt-2">{diagnosis.diagnosis.diagnosis}</p>
                    </div>
                )}
              </div>
            ) : (
                !isLoading && !error && (
                    <div className="text-center text-muted-foreground py-8">
                        <p>Your diagnosis report will be shown here.</p>
                    </div>
                )
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
