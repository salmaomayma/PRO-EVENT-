export type Language = 'fr' | 'ar' | 'en';

export type EventCategory =
  | 'Mariages'
  | 'Anniversaires'
  | 'Conférences'
  | 'Séminaires'
  | 'Concerts'
  | 'Soirées privées'
  | 'Événements professionnels'
  | 'Festivals'
  | 'Team building';

export type UserRole = 'client' | 'admin';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
}

export interface ScheduleItem {
  time: string;
  title: string;
  titleAr?: string;
  titleEn?: string;
}

export interface TicketType {
  id: string;
  name: string;
  nameAr?: string;
  nameEn?: string;
  priceMad: number;
  perks: string;
  perksAr?: string;
  perksEn?: string;
}

export interface EventItem {
  id: string;
  slug: string;
  title: string;
  titleAr: string;
  titleEn: string;
  category: EventCategory;
  city: string;
  venue: string;
  address: string;
  mapQuery?: string;
  date: string;
  time: string;
  endTime: string;
  priceMad: number;
  totalSeats: number;
  availableSeats: number;
  popularity: number;
  published: boolean;
  organizer: string;
  organizerDesc: string;
  shortDesc: string;
  shortDescAr: string;
  shortDescEn: string;
  fullDesc: string;
  fullDescAr: string;
  fullDescEn: string;
  schedule: ScheduleItem[];
  ticketTypes: TicketType[];
  conditions: string;
  conditionsAr: string;
  conditionsEn: string;
  allowOnSitePayment: boolean;
  images: string[];
  createdAt: string;
}

export type PaymentMethod = 'card_cmi' | 'moroccan_wallet' | 'on_site';
export type PaymentStatus = 'pending_gateway' | 'awaiting_onsite' | 'verified_paid' | 'cancelled';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Booking {
  id: string;
  bookingNumber: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  eventVenue: string;
  eventCity: string;
  userId: string | null;
  participantName: string;
  participantEmail: string;
  participantPhone: string;
  ticketTypeId: string;
  ticketTypeName: string;
  quantity: number;
  unitPriceMad: number;
  totalMad: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: BookingStatus;
  emailConfirmationSent: boolean;
  gatewayReference?: string;
  createdAt: string;
  updatedAt: string;
}

export type QuoteStatus = 'new' | 'in_review' | 'quoted' | 'accepted' | 'declined';

export interface QuoteRequest {
  id: string;
  reference: string;
  fullName: string;
  email: string;
  phone: string;
  eventType: EventCategory | string;
  desiredDate: string;
  guestCount: number;
  city: string;
  desiredVenue: string;
  estimatedBudgetMad: number;
  services: string[];
  description: string;
  status: QuoteStatus;
  adminReply?: string;
  repliedAt?: string;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  authorName: string;
  authorRole: string;
  company: string;
  rating: number;
  comment: string;
  commentAr: string;
  commentEn: string;
  isDemoExample: boolean;
  published: boolean;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  language: Language;
  createdAt: string;
}

export interface SiteSettings {
  companyName: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  whatsapp: string;
  mapEmbedQuery: string;
  instagramUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
}

export interface AdminStats {
  totalEvents: number;
  publishedEvents: number;
  totalBookings: number;
  confirmedBookings: number;
  totalClients: number;
  verifiedRevenueMad: number;
  pendingRevenueMad: number;
  totalQuotes: number;
  newQuotes: number;
}
