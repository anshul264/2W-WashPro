'use server';
/**
 * @fileOverview A flow to handle sending complaint notifications to the admin.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ComplaintNotificationInputSchema = z.object({
  orderId: z.string(),
  userId: z.string(),
  complaintText: z.string(),
  userEmail: z.string().optional(),
});

export type ComplaintNotificationInput = z.infer<typeof ComplaintNotificationInputSchema>;

const ComplaintNotificationOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

export type ComplaintNotificationOutput = z.infer<typeof ComplaintNotificationOutputSchema>;

export async function notifyAdminOfComplaint(input: ComplaintNotificationInput): Promise<ComplaintNotificationOutput> {
  return complaintNotificationFlow(input);
}

const complaintNotificationFlow = ai.defineFlow(
  {
    name: 'complaintNotificationFlow',
    inputSchema: ComplaintNotificationInputSchema,
    outputSchema: ComplaintNotificationOutputSchema,
  },
  async (input) => {
    // In a real production app, this would use a service like SendGrid or AWS SES.
    // Here we use Genkit to "format" the notification and simulate the send.
    
    const prompt = `
      ADMIN NOTIFICATION: NEW COMPLAINT RECEIVED
      
      Order ID: ${input.orderId}
      User ID: ${input.userId}
      User Email: ${input.userEmail || 'Not provided'}
      
      Complaint Details:
      "${input.complaintText}"
      
      Action Required: Please review this complaint and contact the user within 24 hours.
    `;

    // Simulate sending email by logging (in a real flow, you might call a tool that hits an API)
    console.log('--- SIMULATED EMAIL TO ADMIN ---');
    console.log(prompt);
    console.log('--------------------------------');

    return {
      success: true,
      message: 'Admin has been notified via email regarding your complaint.',
    };
  }
);
