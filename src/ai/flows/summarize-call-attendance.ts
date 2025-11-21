'use server';
/**
 * @fileOverview Summarizes call attendance recordings to provide key points.
 *
 * - summarizeCallAttendance - A function that summarizes the recorded call.
 * - SummarizeCallAttendanceInput - The input type for the summarizeCallAttendance function.
 * - SummarizeCallAttendanceOutput - The return type for the summarizeCallAttendance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeCallAttendanceInputSchema = z.object({
  callRecordingDataUri: z
    .string()
    .describe(
      "A recording of a phone call, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type SummarizeCallAttendanceInput = z.infer<typeof SummarizeCallAttendanceInputSchema>;

const SummarizeCallAttendanceOutputSchema = z.object({
  summary: z.string().describe('A summary of the call attendance recording.'),
});
export type SummarizeCallAttendanceOutput = z.infer<typeof SummarizeCallAttendanceOutputSchema>;

export async function summarizeCallAttendance(input: SummarizeCallAttendanceInput): Promise<SummarizeCallAttendanceOutput> {
  return summarizeCallAttendanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeCallAttendancePrompt',
  input: {schema: SummarizeCallAttendanceInputSchema},
  output: {schema: SummarizeCallAttendanceOutputSchema},
  prompt: `You are an expert summarizer of call attendance recordings.

You will use this information to summarize the call, and determine the key points of the call.

Use the following as the primary source of information about the call.

Call Recording: {{media url=callRecordingDataUri}}`,
});

const summarizeCallAttendanceFlow = ai.defineFlow(
  {
    name: 'summarizeCallAttendanceFlow',
    inputSchema: SummarizeCallAttendanceInputSchema,
    outputSchema: SummarizeCallAttendanceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
