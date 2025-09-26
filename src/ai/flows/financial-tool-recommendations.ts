// This is a server-side file.
'use server';

/**
 * @fileOverview Provides personalized financial tool recommendations based on FD calculation inputs.
 * This file exports:
 * - `getFinancialToolRecommendations` - A function that takes FD input data and returns financial tool recommendations.
 * - `FinancialToolRecommendationsInput` - The input type for the `getFinancialToolRecommendations` function.
 * - `FinancialToolRecommendationsOutput` - The output type for the `getFinancialToolRecommendations` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FinancialToolRecommendationsInputSchema = z.object({
  fdAmount: z.number().describe('The amount invested in the fixed deposit.'),
  interestRate: z.number().describe('The interest rate of the fixed deposit.'),
  period: z.number().describe('The period of the fixed deposit in months.'),
});
export type FinancialToolRecommendationsInput = z.infer<typeof FinancialToolRecommendationsInputSchema>;

const FinancialToolRecommendationsOutputSchema = z.object({
  recommendations: z.string().describe('Personalized recommendations for other financial tools or investment strategies.'),
});
export type FinancialToolRecommendationsOutput = z.infer<typeof FinancialToolRecommendationsOutputSchema>;

export async function getFinancialToolRecommendations(input: FinancialToolRecommendationsInput): Promise<FinancialToolRecommendationsOutput> {
  return financialToolRecommendationsFlow(input);
}

const financialToolRecommendationsPrompt = ai.definePrompt({
  name: 'financialToolRecommendationsPrompt',
  input: {schema: FinancialToolRecommendationsInputSchema},
  output: {schema: FinancialToolRecommendationsOutputSchema},
  prompt: `Based on the following fixed deposit details, provide personalized recommendations for other financial tools or investment strategies that might be suitable for the user's financial goals. Consider the amount, interest rate, and period to tailor the recommendations.

FD Amount: {{{fdAmount}}}
Interest Rate: {{{interestRate}}}
Period (in months): {{{period}}}`,
});

const financialToolRecommendationsFlow = ai.defineFlow(
  {
    name: 'financialToolRecommendationsFlow',
    inputSchema: FinancialToolRecommendationsInputSchema,
    outputSchema: FinancialToolRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await financialToolRecommendationsPrompt(input);
    return output!;
  }
);
