export type UserRole = 'customer' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string | null;
  phoneNumber?: string;
  role: UserRole;
  createdAt: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  iconName: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  userId: string;
  serviceId: string;
  date: string;
  timeSlot: string;
  status: BookingStatus;
  address: string;
  houseSize: string;
  roomsCount: number;
  bathroomsCount: number;
  additionalNotes: string;
  totalPrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  bookingId: string;
  userId: string;
  rating: number;
  comment: string;
  createdAt: string;
}
