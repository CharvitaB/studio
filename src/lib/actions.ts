"use server";

import { idealWeightRecommendations, type IdealWeightRecommendationsInput, type IdealWeightRecommendationsOutput } from '@/ai/flows/ideal-weight-recommendations';

type AiResult = IdealWeightRecommendationsOutput | { error: string };

export async function getAiRecommendations(input: IdealWeightRecommendationsInput): Promise<AiResult> {
  try {
    const result = await idealWeightRecommendations(input);
    return result;
  } catch (error) {
    console.error("AI recommendation error:", error);
    return { error: "Failed to get AI recommendations. Please try again later." };
  }
}
