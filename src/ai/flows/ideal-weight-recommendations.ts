// ideal-weight-recommendations.ts
'use server';
/**
 * @fileOverview AI-powered ideal weight recommendation flow.
 *
 * This file defines a Genkit flow that takes user's height and current BMI as input,
 * calculates an ideal weight range for a normal BMI, and provides personalized recommendations
 * on how to achieve it.
 *
 * @exports {
 *   idealWeightRecommendations: (input: IdealWeightRecommendationsInput) => Promise<IdealWeightRecommendationsOutput>;
 *   IdealWeightRecommendationsInput: z.infer<typeof IdealWeightRecommendationsInputSchema>;
 *   IdealWeightRecommendationsOutput: z.infer<typeof IdealWeightRecommendationsOutputSchema>;
 * }
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdealWeightRecommendationsInputSchema = z.object({
  heightCm: z
    .number()
    .describe('The user`s height in centimeters')
    .min(50, 'Height must be at least 50 cm')
    .max(300, 'Height must be no more than 300 cm'),
  currentBmi: z
    .number()
    .describe('The user`s current BMI')
    .min(10, 'BMI must be at least 10')
    .max(50, 'BMI must be no more than 50'),
});

export type IdealWeightRecommendationsInput = z.infer<typeof IdealWeightRecommendationsInputSchema>;

const IdealWeightRecommendationsOutputSchema = z.object({
  idealWeightRangeKg: z
    .object({
      min: z.number().describe('The minimum ideal weight in kilograms'),
      max: z.number().describe('The maximum ideal weight in kilograms'),
    })
    .describe('The ideal weight range in kilograms for a normal BMI'),
  recommendations: z.string().describe('Personalized recommendations on how to achieve the ideal weight range.'),
  isAttainable: z.boolean().describe('If the user can realistically attain the recommended BMI'),
});

export type IdealWeightRecommendationsOutput = z.infer<typeof IdealWeightRecommendationsOutputSchema>;

export async function idealWeightRecommendations(
  input: IdealWeightRecommendationsInput
): Promise<IdealWeightRecommendationsOutput> {
  return idealWeightRecommendationsFlow(input);
}

const idealWeightRecommendationsPrompt = ai.definePrompt({
  name: 'idealWeightRecommendationsPrompt',
  input: {schema: IdealWeightRecommendationsInputSchema},
  output: {schema: IdealWeightRecommendationsOutputSchema},
  prompt: `You are a personal health and fitness assistant.

Given the user's height and current BMI, calculate the ideal weight range
for a normal BMI (18.5 - 24.9). Also determine whether that BMI is realistically attainable.

Then, provide personalized recommendations on how to achieve the ideal weight range.

Respond in the following format:
{
  "idealWeightRangeKg": {
    "min": <minimum ideal weight in kilograms>,
    "max": <maximum ideal weight in kilograms>
  },
  "recommendations": <personalized recommendations on how to achieve the ideal weight range>,
  "isAttainable": <true|false>
}

User's Height (cm): {{{heightCm}}}
User's Current BMI: {{{currentBmi}}}
`,
});

const idealWeightRecommendationsFlow = ai.defineFlow(
  {
    name: 'idealWeightRecommendationsFlow',
    inputSchema: IdealWeightRecommendationsInputSchema,
    outputSchema: IdealWeightRecommendationsOutputSchema,
  },
  async input => {
    // Calculate ideal weight range
    const heightInMeters = input.heightCm / 100;
    const minWeight = 18.5 * (heightInMeters * heightInMeters);
    const maxWeight = 24.9 * (heightInMeters * heightInMeters);

    const {output} = await idealWeightRecommendationsPrompt(input);

    // Enforce the calculated values, and return.
    return {
      ...output,
      idealWeightRangeKg: {
        min: minWeight,
        max: maxWeight,
      },
    };
  }
);
