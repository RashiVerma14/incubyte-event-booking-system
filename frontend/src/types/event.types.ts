export interface EventItem {
  _id: string;
  eventCode: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  dateTime: string;
  price: number;
  totalSeats: number;
  availableSeats: number;
  imageUrl: string;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface EventSearchParams {
  q?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
  sortBy?: 'dateTime' | 'price' | 'createdAt' | 'availableSeats' | 'name';
  order?: 'asc' | 'desc';
}

export interface EventFormInput {
  eventCode: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  dateTime: string;
  price: number;
  totalSeats: number;
  imageUrl: string;
  isFeatured: boolean;
}
