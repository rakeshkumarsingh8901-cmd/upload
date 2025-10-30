'use server';

/**
 * @fileOverview This file defines a Genkit flow to generate a file description based on the file name.
 *
 * @remarks
 * The flow takes a file name as input and returns a generated description for the file.
 *
 * @exports generateFileDescription - The main function to trigger the file description generation flow.
 * @exports GenerateFileDescriptionInput - The input type for the generateFileDescription function.
 * @exports GenerateFileDescriptionOutput - The output type for the generateFileDescription function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Define the input schema for the flow
const GenerateFileDescriptionInputSchema = z.object({
  filename: z.string().describe('The name of the file to generate a description for.'),
});

export type GenerateFileDescriptionInput = z.infer<
  typeof GenerateFileDescriptionInputSchema
>;

// Define the output schema for the flow
const GenerateFileDescriptionOutputSchema = z.object({
  description: z.string().describe('The generated description of the file.'),
});

export type GenerateFileDescriptionOutput = z.infer<
  typeof GenerateFileDescriptionOutputSchema
>;

// Define the main function that will be called from the client
export async function generateFileDescription(
  input: GenerateFileDescriptionInput
): Promise<GenerateFileDescriptionOutput> {
  return generateFileDescriptionFlow(input);
}

// Define the prompt
const generateFileDescriptionPrompt = ai.definePrompt({
  name: 'generateFileDescriptionPrompt',
  input: { schema: GenerateFileDescriptionInputSchema },
  output: { schema: GenerateFileDescriptionOutputSchema },
  prompt: `You are an expert at generating file descriptions based on the filename. Generate a concise description for the following filename: {{{filename}}}`,
});

// Define the flow
const generateFileDescriptionFlow = ai.defineFlow(
  {
    name: 'generateFileDescriptionFlow',
    inputSchema: GenerateFileDescriptionInputSchema,
    outputSchema: GenerateFileDescriptionOutputSchema,
  },
  async input => {
    const { output } = await generateFileDescriptionPrompt(input);
    return output!;
  }
);
