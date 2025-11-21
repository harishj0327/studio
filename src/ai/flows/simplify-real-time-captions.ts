'use server';
/**
 * @fileOverview A flow to simplify real-time captions for users with low literacy.
 *
 * - simplifyRealTimeCaptions - A function that simplifies real-time captions.
 * - SimplifyRealTimeCaptionsInput - The input type for the simplifyRealTimeCaptions function.
 * - SimplifyRealTimeCaptionsOutput - The return type for the simplifyRealTimeCaptions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SimplifyRealTimeCaptionsInputSchema = z.object({
  text: z.string().describe('The text to simplify.'),
});
export type SimplifyRealTimeCaptionsInput = z.infer<typeof SimplifyRealTimeCaptionsInputSchema>;

const SimplifyRealTimeCaptionsOutputSchema = z.object({
  simplifiedText: z.string().describe('The simplified text.'),
});
export type SimplifyRealTimeCaptionsOutput = z.infer<typeof SimplifyRealTimeCaptionsOutputSchema>;

export async function simplifyRealTimeCaptions(
  input: SimplifyRealTimeCaptionsInput
): Promise<SimplifyRealTimeCaptionsOutput> {
  return simplifyRealTimeCaptionsFlow(input);
}

const simplifyRealTimeCaptionsPrompt = ai.definePrompt({
  name: 'simplifyRealTimeCaptionsPrompt',
  input: {schema: SimplifyRealTimeCaptionsInputSchema},
  output: {schema: SimplifyRealTimeCaptionsOutputSchema},
  prompt: `You are an expert in simplifying complex text for users with low literacy.

  Simplify the following text so that it is easy to understand:

  {{{text}}}`,
});

const simplifyRealTimeCaptionsFlow = ai.defineFlow(
  {
    name: 'simplifyRealTimeCaptionsFlow',
    inputSchema: SimplifyRealTimeCaptionsInputSchema,
    outputSchema: SimplifyRealTimeCaptionsOutputSchema,
  },
  async input => {
    const {output} = await simplifyRealTimeCaptionsPrompt(input);
    return output!;
  }
);
