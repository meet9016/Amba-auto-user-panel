export type VehicleType = "CAR" | "BIKE";
export type VehicleStatus =
  | "AVAILABLE"
  | "BOOKED"
  | "IN_AUCTION"
  | "SOLD"
  | "HANDED_OVER"
  | "ARCHIVED";

export interface VehicleImage {
  id: string;
  url: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface VehicleDocument {
  id: string;
  docType: string;
  title: string;
  isVerified: boolean;
  uploadedAt: string;
}

export interface Vehicle {
  id: string;
  code: string;
  type: VehicleType;
  title: string;
  brand: string;
  model: string;
  variant?: string | null;
  year: number;
  price: number;
  mileageKm: number;
  fuelType: string;
  transmission: string;
  engineCc?: number | null;
  color: string;
  ownersCount: number;
  registrationNumber: string;
  registrationCity: string;
  description: string;
  highlights: string[];
  specifications: Record<string, string>;
  status: VehicleStatus;
  isPublished: boolean;
  isFeatured: boolean;
  images: VehicleImage[];
  documents?: VehicleDocument[];
  isWishlisted?: boolean;
  existingBooking?: Booking | null;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  badgeText?: string | null;
  imageUrl: string;
  ctaLabel?: string | null;
  ctaLink?: string | null;
}

export interface SiteContent {
  id: string;
  key: string;
  title: string;
  content: string;
}

export interface DealerProfile {
  id: string;
  userId: string;
  dealershipName: string;
  licenseNumber: string;
  address: string;
  city: string;
  approvalStatus: "PENDING" | "APPROVED" | "SUSPENDED";
  approvedAt?: string | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  city?: string | null;
  role: "ADMIN" | "CUSTOMER" | "DEALER";
  dealerProfile?: DealerProfile | null;
}

export type AuctionStatus =
  | "SCHEDULED"
  | "LIVE"
  | "ENDED_PENDING_APPROVAL"
  | "ENDED_NO_BIDS"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export interface Bid {
  id: string;
  auctionId: string;
  vehicleId: string;
  dealerId: string;
  amount: number;
  roundNumber: number;
  isWinning: boolean;
  createdAt: string;
  dealer?: {
    id: string;
    name: string;
    dealerProfile?: { dealershipName: string; city: string } | null;
  } | null;
  auction?: {
    id: string;
    auctionCode: string;
    status: AuctionStatus;
    currentHighestBid?: number | null;
    roundNumber: number;
    endsAt: string;
  } | null;
  vehicle?: Vehicle | null;
}

export interface Auction {
  id: string;
  auctionCode: string;
  vehicleId: string;
  roundNumber: number;
  previousAuctionId?: string | null;
  startsAt: string;
  endsAt: string;
  startingPrice: number;
  bidIncrement: number;
  currentHighestBid?: number | null;
  highestBidderId?: string | null;
  status: AuctionStatus;
  adminDecisionNotes?: string | null;
  decidedAt?: string | null;
  vehicle?: Vehicle & {
    handover?: {
      id: string;
      status: string;
      finalPrice: number;
      handoverDate?: string | null;
      deliveryAddress?: string | null;
    } | null;
  };
  highestBidder?: {
    id: string;
    name: string;
    dealerProfile?: { dealershipName: string; city: string } | null;
  } | null;
  bids?: Bid[];
  _count?: { bids: number };
}

export interface Booking {
  id: string;
  bookingCode: string;
  vehicleId: string;
  customerId: string;
  preferredDate?: string | null;
  phone: string;
  customerNotes?: string | null;
  adminNotes?: string | null;
  status: "PENDING" | "CONFIRMED" | "REJECTED" | "CANCELLED" | "COMPLETED";
  createdAt: string;
  confirmedAt?: string | null;
  vehicle: Vehicle;
}

export interface Enquiry {
  id: string;
  subject: string;
  message: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  adminReply?: string | null;
  repliedAt?: string | null;
  createdAt: string;
  vehicle?: { id: string; title: string; type: VehicleType } | null;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}
