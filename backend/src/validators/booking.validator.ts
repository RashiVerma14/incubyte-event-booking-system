import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const bookTicketsSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid event ID format'),
  }),
  body: z.object({
    tickets: z
      .number({
        required_error: 'Ticket count is required',
        invalid_type_error: 'Ticket count must be an integer',
      })
      .int('Ticket count must be an integer')
      .min(1, 'Minimum ticket quantity is 1')
      .max(50, 'Maximum 50 tickets can be booked per transaction'),
  }),
});

export const bookingIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid booking ID format'),
  }),
});
