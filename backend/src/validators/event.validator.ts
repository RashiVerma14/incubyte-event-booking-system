import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const httpUrlSchema = z
  .string({ required_error: 'Image URL is required' })
  .trim()
  .url('Image URL must be a valid URL')
  .refine(
    (url) => url.startsWith('http://') || url.startsWith('https://'),
    'Image URL must use http or https',
  );

export const eventIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid event ID format'),
  }),
});

export const createEventSchema = z.object({
  body: z.object({
    eventCode: z
      .string({ required_error: 'Event code is required' })
      .trim()
      .min(2, 'Event code must be at least 2 characters')
      .max(40, 'Event code cannot exceed 40 characters')
      .toUpperCase(),
    name: z
      .string({ required_error: 'Event name is required' })
      .trim()
      .min(3, 'Event name must be at least 3 characters')
      .max(140, 'Event name cannot exceed 140 characters'),
    description: z
      .string({ required_error: 'Description is required' })
      .trim()
      .min(10, 'Description must be at least 10 characters')
      .max(3000, 'Description cannot exceed 3000 characters'),
    venue: z
      .string({ required_error: 'Venue is required' })
      .trim()
      .min(2, 'Venue must be at least 2 characters')
      .max(200, 'Venue cannot exceed 200 characters'),
    category: z
      .string({ required_error: 'Category is required' })
      .trim()
      .min(2, 'Category must be at least 2 characters')
      .max(60, 'Category cannot exceed 60 characters'),
    dateTime: z.coerce.date({ required_error: 'Event date and time is required' }),
    price: z.coerce
      .number({ required_error: 'Ticket price is required' })
      .min(0, 'Ticket price cannot be negative'),
    totalSeats: z.coerce
      .number({ required_error: 'Total seats is required' })
      .int('Total seats must be an integer')
      .min(1, 'Total seats must be at least 1'),
    imageUrl: httpUrlSchema,
    isFeatured: z.boolean().optional().default(false),
  }),
});

export const updateEventSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid event ID format'),
  }),
  body: z
    .object({
      eventCode: z.string().trim().min(2).max(40).toUpperCase().optional(),
      name: z.string().trim().min(3).max(140).optional(),
      description: z.string().trim().min(10).max(3000).optional(),
      venue: z.string().trim().min(2).max(200).optional(),
      category: z.string().trim().min(2).max(60).optional(),
      dateTime: z.coerce.date().optional(),
      price: z.coerce.number().min(0).optional(),
      totalSeats: z.coerce.number().int().min(1).optional(),
      addSeats: z.coerce.number().int().min(1, 'Seats to add must be at least 1').optional(),
      imageUrl: httpUrlSchema.optional(),
      isFeatured: z.boolean().optional(),
    })
    .refine((data) => !(data.totalSeats !== undefined && data.addSeats !== undefined), {
      message: 'Provide either totalSeats or addSeats, not both',
    }),
});

export const searchEventsQuerySchema = z.object({
  query: z.object({
    q: z.string().trim().optional(),
    name: z.string().trim().optional(),
    venue: z.string().trim().optional(),
    category: z.string().trim().optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    featured: z
      .enum(['true', 'false'])
      .transform((val) => val === 'true')
      .optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
    sortBy: z.enum(['dateTime', 'price', 'createdAt', 'availableSeats', 'name']).default('dateTime'),
    order: z.enum(['asc', 'desc']).default('asc'),
  }),
});

export const addSeatsSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid event ID format'),
  }),
  body: z.object({
    seats: z
      .number({
        required_error: 'Seat count is required',
        invalid_type_error: 'Seat count must be a positive integer',
      })
      .int('Seat count must be a positive whole number')
      .min(1, 'Seat count must be at least 1')
      .max(100000, 'Seat count cannot exceed 100000'),
  }),
});

export type CreateEventInput = z.infer<typeof createEventSchema>['body'];
export type UpdateEventInput = z.infer<typeof updateEventSchema>['body'];
export type AddSeatsInput = z.infer<typeof addSeatsSchema>['body'];
export type SearchEventsQuery = z.infer<typeof searchEventsQuerySchema>['query'];
