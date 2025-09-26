"use client";

import type { IdealWeightRecommendationsOutput } from '@/ai/flows/ideal-weight-recommendations';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Lightbulb, TrendingDown, TrendingUp, Award } from 'lucide-react';

type AiRecommendationsProps = {
  data: IdealWeightRecommendationsOutput;
  currentBmi: number;
};

export function AiRecommendations({ data, currentBmi }: AiRecommendationsProps) {
  const { idealWeightRangeKg, recommendations, isAttainable } = data;
  
  const needsWeightLoss = currentBmi >= 25;
  const inNormalRange = currentBmi >= 18.5 && currentBmi < 25;

  let trendIcon;
  if (inNormalRange) {
    trendIcon = <Award className="h-6 w-6 text-primary" />;
  } else if (needsWeightLoss) {
    trendIcon = <TrendingDown className="h-6 w-6 text-destructive" />;
  } else {
    trendIcon = <TrendingUp className="h-6 w-6 text-blue-500" />;
  }
  
  return (
    <Card className="bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-start gap-4">
          <div className="bg-primary/10 p-2 rounded-full">
            <Lightbulb className="h-6 w-6 text-primary" />
          </div>
          <div>
            <CardTitle className="font-headline text-2xl">AI-Powered Insights</CardTitle>
            <CardDescription>Personalized recommendations to help you reach your goals.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-lg border bg-muted/50 p-4">
          <div className="text-center sm:text-left">
            <p className="text-sm text-muted-foreground">Your Ideal Weight Range</p>
            <p className="text-2xl font-bold text-primary">
              {idealWeightRangeKg.min.toFixed(1)} - {idealWeightRangeKg.max.toFixed(1)} kg
            </p>
          </div>
          <div className="bg-background p-3 rounded-full shadow-inner">
            {trendIcon}
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-lg mb-2">Recommendations</h4>
          <p className="text-muted-foreground whitespace-pre-wrap">{recommendations}</p>
        </div>
        
        {isAttainable !== undefined && (
           <div className={`text-sm p-3 rounded-md flex items-center gap-2 ${isAttainable ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
            <Award className="h-4 w-4" />
            <span className="font-medium">
              {isAttainable ? "Your weight goal is realistically attainable." : "Achieving this goal may be challenging, but progress is possible."}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
