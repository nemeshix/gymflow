// This file is the AI-powered weight suggestion flow, which takes workout data, effort, and pain levels as input and suggests an appropriate weight for the next set.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const WeightSuggestionInputSchema = z.object({
  exercise: z.string().describe('The name of the exercise.'),
  lastWeightUsed: z.number().describe('The weight used in the last set.'),
  repsDone: z.number().describe('The number of repetitions completed in the last set.'),
  effort1To5: z.number().describe('The perceived effort level on a scale of 1 to 5.'),
  pain0To5: z.number().describe('The pain level reported on a scale of 0 to 5.'),
  previousWeights: z.array(z.number()).describe('An array of weights used in previous sets of this exercise.'),
});
export type WeightSuggestionInput = z.infer<typeof WeightSuggestionInputSchema>;

const WeightSuggestionOutputSchema = z.object({
  suggestedWeight: z.number().describe('The suggested weight for the next set.'),
  reasoning: z.string().describe('The AI reasoning behind the suggested weight.'),
});
export type WeightSuggestionOutput = z.infer<typeof WeightSuggestionOutputSchema>;

export async function suggestWeight(input: WeightSuggestionInput): Promise<WeightSuggestionOutput> {
  return weightSuggestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'weightSuggestionPrompt',
  input: {schema: WeightSuggestionInputSchema},
  output: {schema: WeightSuggestionOutputSchema},
  prompt: `You are an expert fitness coach providing weight suggestions for gym exercises.

  Based on the user's last set, and the history of their previous weights, you need to suggest a weight for the next set. Consider the effort and pain levels reported by the user.

  Here's the information:
  Exercise: {{{exercise}}}
  Last weight used: {{{lastWeightUsed}}} kg
  Reps done: {{{repsDone}}}
  Effort level (1-5): {{{effort1To5}}}
  Pain level (0-5): {{{pain0To5}}}
  Previous weights: {{{previousWeights}}}

  Reasoning:
  *   If pain is 4 or higher, suggest reducing weight and/or range of motion. Explain to the user that they should prioritize pain reduction over intensity.
  *   If effort is consistently <= 2 over several sessions, suggest increasing weight.
  *   Otherwise, maintain or slightly increase weight if reps were achieved successfully and pain is low.

  Based on this information, provide a suggested weight and explain your reasoning.
  Format your response as a JSON object.
  Ensure that the suggestedWeight field is a valid number.
  {{output schema=WeightSuggestionOutputSchema}}
  `,
});

const weightSuggestionFlow = ai.defineFlow(
  {
    name: 'weightSuggestionFlow',
    inputSchema: WeightSuggestionInputSchema,
    outputSchema: WeightSuggestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
