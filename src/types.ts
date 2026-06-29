export type RequestStatus = 'open' | 'accepted' | 'completed' | 'cancelled';

export interface HelpRequest {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  duration: number; // in hours, e.g. 0.5, 1.0, 1.5, etc.
  creditCost: number; // 2 credits per hour, e.g., duration * 2
  askerId: string;
  askerName: string;
  askerAvatarColor: string;
  askerInitials: string;
  helperId?: string;
  helperName?: string;
  status: RequestStatus;
  createdAt: string; // e.g., ISO date
  acceptedAt?: string;
  completedAt?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  credits: number;
  avatarColor: string;
  initials: string;
  rating: number;
  completedHelps: number;
  bio: string;
  location: string;
}
