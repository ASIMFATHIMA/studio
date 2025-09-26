"use server";

import {
  getFinancialToolRecommendations,
  type FinancialToolRecommendationsInput,
} from "@/ai/flows/financial-tool-recommendations";

export async function getRecommendationsAction(
  input: FinancialToolRecommendationsInput
) {
  try {
    const result = await getFinancialToolRecommendations(input);
    return { success: true, data: result };
  } catch (error) {
    console.error("AI recommendation error:", error);
    return {
      success: false,
      error: "We had trouble getting your AI recommendations. Please try again.",
    };
  }
}
