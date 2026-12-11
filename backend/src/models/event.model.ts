import mongoose, { Document, Schema } from 'mongoose';

export interface IEvent extends Document {
  _id: mongoose.Types.ObjectId;
  eventCode: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  dateTime: Date;
  price: number;
  totalSeats: number;
  availableSeats: number;
  imageUrl: string;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<IEvent>(
  {
    eventCode: {
      type: String,
      required: [true, 'Event code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [40, 'Event code cannot exceed 40 characters'],
    },
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
      minlength: [3, 'Event name must be at least 3 characters'],
      maxlength: [140, 'Event name cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
      maxlength: [200, 'Venue cannot exceed 200 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      maxlength: [60, 'Category cannot exceed 60 characters'],
    },
    dateTime: {
      type: Date,
      required: [true, 'Event date and time is required'],
    },
    price: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: [0, 'Ticket price cannot be negative'],
    },
    totalSeats: {
      type: Number,
      required: [true, 'Total seats is required'],
      min: [1, 'Total seats must be at least 1'],
    },
    availableSeats: {
      type: Number,
      required: [true, 'Available seats is required'],
      min: [0, 'Available seats cannot be negative'],
    },
    imageUrl: {
      type: String,
      required: [true, 'Event image URL is required'],
      trim: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

eventSchema.index({ dateTime: 1, category: 1 });
eventSchema.index({ price: 1 });
eventSchema.index({ name: 'text', venue: 'text', description: 'text' });

export const EventModel = mongoose.model<IEvent>('Event', eventSchema);
