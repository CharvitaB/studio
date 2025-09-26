"use client";

import { useState, useMemo, useTransition } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BmiChart } from '@/components/bmi-chart';
import { AiRecommendations } from '@/components/ai-recommendations';
import { Skeleton } from '@/components/ui/skeleton';

import { getAiRecommendations } from '@/lib/actions';
import { calculateBmiMetric, calculateBmiImperial, getBmiCategory, calculateIdealWeightMetric } from '@/lib/bmi';
import type { BmiResult, Unit } from '@/lib/definitions';
import type { IdealWeightRecommendationsOutput } from '@/ai/flows/ideal-weight-recommendations';
import { Scale, Ruler, BrainCircuit } from 'lucide-react';

const metricSchema = z.object({
  weight: z.coerce.number({ invalid_type_error: "Must be a number" }).positive("Weight must be positive."),
  height: z.coerce.number({ invalid_type_error: "Must be a number" }).positive("Height must be positive."),
});

const imperialSchema = z.object({
  weight: z.coerce.number({ invalid_type_error: "Must be a number" }).positive("Weight must be positive."),
  feet: z.coerce.number({ invalid_type_error: "Must be a number" }).int().positive("Feet must be a positive integer."),
  inches: z.coerce.number({ invalid_type_error: "Must be a number" }).int().min(0, "Inches cannot be negative").max(11, "Inches must be less than 12."),
});

type FormValues = {
  weight?: number | '';
  height?: number | '';
  feet?: number | '';
  inches?: number | '';
};

export default function BmiCalculatorCard() {
  const [unit, setUnit] = useState<Unit>('metric');
  const [result, setResult] = useState<BmiResult | null>(null);
  const [aiData, setAiData] = useState<IdealWeightRecommendationsOutput | null>(null);
  const [isPending, startTransition] = useTransition();

  const currentSchema = useMemo(() => (unit === 'metric' ? metricSchema : imperialSchema), [unit]);
  
  const form = useForm<FormValues>({
    resolver: zodResolver(currentSchema),
    defaultValues: {
      weight: '',
      height: '',
      feet: '',
      inches: '',
    },
  });

  const handleUnitChange = (value: string) => {
    setUnit(value as Unit);
    form.reset();
    setResult(null);
    setAiData(null);
  };
  
  const onSubmit: SubmitHandler<FormValues> = (data) => {
    let bmi: number;
    let heightCm: number;

    if (unit === 'metric' && data.weight && data.height) {
      bmi = calculateBmiMetric(Number(data.weight), Number(data.height));
      heightCm = Number(data.height);
    } else if (unit === 'imperial' && data.weight && data.feet && data.inches !== undefined && data.inches !== '') {
      bmi = calculateBmiImperial(Number(data.weight), Number(data.feet), Number(data.inches));
      heightCm = (Number(data.feet) * 12 + Number(data.inches)) * 2.54;
    } else {
      return;
    }

    const category = getBmiCategory(bmi);
    const idealWeight = calculateIdealWeightMetric(heightCm);
    
    setResult({ bmi, category, idealWeightRange: idealWeight });
    setAiData(null); // Clear previous AI data

    startTransition(async () => {
      const aiResult = await getAiRecommendations({ heightCm, currentBmi: bmi });
      if (!('error' in aiResult)) {
        setAiData(aiResult);
      }
    });
  };

  return (
    <>
      <Card className="overflow-hidden shadow-lg">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">Enter Your Details</CardTitle>
              <CardDescription>Select your preferred units and enter your measurements.</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={unit} onValueChange={handleUnitChange} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="metric">Metric</TabsTrigger>
                  <TabsTrigger value="imperial">Imperial</TabsTrigger>
                </TabsList>
                <TabsContent value="metric" className="mt-6">
                  <div className="space-y-4">
                    <FormField control={form.control} name="weight" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Weight (kg)</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Scale className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                              <Input {...field} type="number" step="0.1" placeholder="e.g., 70" className="pl-10" />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField control={form.control} name="height" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Height (cm)</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Ruler className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                              <Input {...field} type="number" step="1" placeholder="e.g., 175" className="pl-10" />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </TabsContent>
                <TabsContent value="imperial" className="mt-6">
                  <div className="space-y-4">
                     <FormField control={form.control} name="weight" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Weight (lb)</FormLabel>
                          <FormControl>
                           <div className="relative">
                              <Scale className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                              <Input {...field} type="number" step="0.1" placeholder="e.g., 154" className="pl-10" />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormItem>
                       <FormLabel>Height</FormLabel>
                       <div className="flex gap-4">
                         <FormField control={form.control} name="feet" render={({ field }) => (
                             <FormItem className="flex-1">
                               <FormControl>
                                <div className="relative">
                                  <Ruler className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                  <Input {...field} type="number" step="1" placeholder="Feet" className="pl-10" />
                                </div>
                               </FormControl>
                               <FormMessage />
                             </FormItem>
                           )}
                         />
                         <FormField control={form.control} name="inches" render={({ field }) => (
                             <FormItem className="flex-1">
                               <FormControl>
                                <div className="relative">
                                  <Ruler className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                  <Input {...field} type="number" step="1" placeholder="Inches" className="pl-10" />
                                </div>
                               </FormControl>
                               <FormMessage />
                             </FormItem>
                           )}
                         />
                       </div>
                    </FormItem>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" size="lg" disabled={form.formState.isSubmitting}>
                <BrainCircuit className="mr-2 h-5 w-5" />
                Calculate & Get Insights
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
      
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="mt-8 space-y-8"
          >
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="font-headline text-2xl">Your Results</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center bg-muted/50 p-6 rounded-lg">
                  <p className="text-sm text-muted-foreground">Your Body Mass Index (BMI) is</p>
                  <p className="text-6xl font-bold" style={{ color: result.category.color }}>
                    {result.bmi.toFixed(1)}
                  </p>
                  <p className="font-semibold text-lg" style={{ color: result.category.color }}>
                    {result.category.label}
                  </p>
                </div>
                <div>
                  <BmiChart bmiValue={result.bmi} />
                </div>
              </CardContent>
            </Card>

            {isPending ? (
              <Card>
                <CardHeader>
                   <CardTitle className="font-headline text-2xl">Generating AI Insights...</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Skeleton className="h-12 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </CardContent>
              </Card>
            ) : aiData && (
              <AiRecommendations data={aiData} currentBmi={result.bmi} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
