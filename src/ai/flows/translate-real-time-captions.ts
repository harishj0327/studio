'use server';
/**
 * @fileOverview A real-time caption translation AI agent.
 *
 * - translateRealTimeCaptions - A function that handles the real-time caption translation process.
 * - TranslateRealTimeCaptionsInput - The input type for the translateRealTimeCaptions function.
 * - TranslateRealTimeCaptionsOutput - The return type for the translateRealTimeCaptions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranslateRealTimeCaptionsInputSchema = z.object({
  text: z.string().describe('The text to translate.'),
  targetLanguage: z.string().describe('The language to translate the text to.'),
});
export type TranslateRealTimeCaptionsInput = z.infer<
  typeof TranslateRealTimeCaptionsInputSchema
>;

const TranslateRealTimeCaptionsOutputSchema = z.object({
  translatedText: z.string().describe('The translated text.'),
});
export type TranslateRealTimeCaptionsOutput = z.infer<
  typeof TranslateRealTimeCaptionsOutputSchema
>;

export async function translateRealTimeCaptions(
  input: TranslateRealTimeCaptionsInput
): Promise<TranslateRealTimeCaptionsOutput> {
  return translateRealTimeCaptionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'translateRealTimeCaptionsPrompt',
  input: {schema: TranslateRealTimeCaptionsInputSchema},
  output: {schema: TranslateRealTimeCaptionsOutputSchema},
  prompt: `Translate the following text to {{targetLanguage}}:\n\n{{text}}`,
});

const translateRealTimeCaptionsFlow = ai.defineFlow(
  {
    name: 'translateRealTimeCaptionsFlow',
    inputSchema: TranslateRealTimeCaptionsInputSchema,
    outputSchema: TranslateRealTimeCaptionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
