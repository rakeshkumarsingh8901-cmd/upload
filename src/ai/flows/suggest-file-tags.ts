'use server';

/**
 * @fileOverview AI flow for suggesting relevant tags for files based on their content.
 *
 * - suggestFileTags - A function that suggests relevant tags for a given file description.
 * - SuggestFileTagsInput - The input type for the suggestFileTags function.
 * - SuggestFileTagsOutput - The return type for the suggestFileTags function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestFileTagsInputSchema = z.object({
  fileDescription: z
    .string()
    .describe('The textual description of the file content.'),
});

export type SuggestFileTagsInput = z.infer<typeof SuggestFileTagsInputSchema>;

const SuggestFileTagsOutputSchema = z.object({
  tags: z
    .array(z.string())
    .describe('An array of suggested tags for the file.'),
});

export type SuggestFileTagsOutput = z.infer<typeof SuggestFileTagsOutputSchema>;

export async function suggestFileTags(input: SuggestFileTagsInput): Promise<SuggestFileTagsOutput> {
  return suggestFileTagsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestFileTagsPrompt',
  input: {schema: SuggestFileTagsInputSchema},
  output: {schema: SuggestFileTagsOutputSchema},
  prompt: `You are a helpful assistant designed to suggest relevant tags for files based on their content description.

  Please provide an array of tags that would be helpful for categorizing and searching for the file.

  Description: {{{fileDescription}}}
  `,
});

const suggestFileTagsFlow = ai.defineFlow(
  {
    name: 'suggestFileTagsFlow',
    inputSchema: SuggestFileTagsInputSchema,
    outputSchema: SuggestFileTagsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
