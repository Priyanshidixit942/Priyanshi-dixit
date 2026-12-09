export type UserRole = 'student' | 'authority';

export type ItemType = 'Lost' | 'Found';

export type ItemCategory =
  | 'Stationery'
  | 'Electronics'
  | 'ID Cards'
  | 'Books and Notes'
  | 'Keys'
  | 'Bags and Backpacks'
  | 'Water Bottles'
  | 'Clothing'
  | 'Accessories'
  | 'Documents'
  | 'Sports Equipment'
  | 'Other';

export type ItemLocation =
  | 'Library'
  | 'Academic Block'
  | 'Classroom'
  | 'Laboratory'
  | 'Computer Lab'
  | 'Cafeteria'
  | 'Canteen'
  | 'Main Gate'
  | 'Hostel'
  | 'Boys Hostel'
  | 'Girls Hostel'
  | 'Auditorium'
  | 'Sports Ground'
  | 'Parking Area'
  | 'Administrative Block'
  | 'Seminar Hall'
  | 'Bus Stop'
  | 'Other';

export type ItemStatus =
  | 'Active'
  | 'Matched / Handover Scheduled'
  | 'Resolved'
  | 'Archived';

export type ClaimStatus = 'Pending' | 'Approved' | 'Rejected';

export type SightingType =
  | 'Saw it at a location'
  | 'Have it safely with me';

export type SightingStatus = 'Pending' | 'Verified' | 'Dismissed';

export type MessageTopicCategory =
  | 'Lost Item Query'
  | 'Found Item Handover'
  | 'General / Verification Query';

export type MessageUrgencySlot =
  | 'Morning 9 AM - 12 PM'
  | 'Afternoon 12 PM - 4 PM'
  | 'Urgent ID/Exam Issue';

export type AppPage =
  | 'dashboard'
  | 'browse'
  | 'collegemap'
  | 'report'
  | 'details'
  | 'claims'
  | 'messages'
  | 'leaderboard'
  | 'profile';

export type LanguageCode = 'en' | 'hi';

export type ThemeMode = 'light' | 'dark';

export type JourneyStageId =
  | 'reported'
  | 'listed'
  | 'match_found'
  | 'claim_submitted'
  | 'authority_verification'
  | 'claim_decision'
  | 'returned'
  | 'resolved';

export interface JourneyEvent {
  id: string;
  stage: JourneyStageId;
  label: string;
  description: string;
  timestamp: string;
  status: 'completed' | 'active' | 'rejected';
}

export interface UserAccount {
  id: string;
  role: UserRole;
  name: string;
  identifier: string; // University Roll Number (student) or Staff ID (authority)
  email: string;
  state: string;
  district?: string;
  city: string;
  college: string;
  isDemo?: boolean;
  created_at: string;
}

export interface GpsCoordinates {
  lat: number;
  lng: number;
  accuracyMeters?: number;
  capturedAt?: string;
  source?: 'gps' | 'college' | 'manual';
}

export interface LostFoundItem {
  id: string;
  reporter_id: string;
  type: ItemType;
  category: ItemCategory;
  location: ItemLocation;
  description: string;
  status: ItemStatus;
  title: string;
  created_at: string;
  urgent?: boolean;
  color?: string;
  brand?: string;
  gps?: GpsCoordinates;
  archived_at?: string;
  handover_confirmed_at?: string;
  handover_confirmed_by?: string;
  journey_history?: JourneyEvent[];
  state?: string;
  district?: string;
  city?: string;
  college?: string;
}

export interface ItemPhoto {
  item_id: string;
  storage_path: string;
}

export interface ItemClaim {
  id: string;
  item_id: string;
  claimant_id: string;
  private_proof: string;
  status: ClaimStatus;
  pickup_code?: string;
  created_at: string;
  reviewed_at?: string;
}

export interface MatchDecisionRecord {
  id: string;
  lost_item_id: string;
  found_item_id: string;
  score: number;
  status: 'confirmed' | 'dismissed';
  decided_by: string;
  decided_at: string;
}

export interface MatchCandidate {
  matchedItem: LostFoundItem;
  lostItemId: string;
  foundItemId: string;
  score: number;
  reasons: string[];
  isStrongMatch: boolean;
  decisionStatus: 'pending' | 'confirmed' | 'dismissed';
}

export type SamaritanReason =
  | 'found_reported'
  | 'match_verified'
  | 'item_returned';

export interface SamaritanPointEvent {
  id: string;
  user_id: string;
  college: string;
  item_id: string;
  reason: SamaritanReason;
  points: number;
  created_at: string;
}

export interface ItemSighting {
  id: string;
  lost_item_id: string;
  spotter_id: string;
  sighting_type: SightingType;
  location_spotted: string;
  note: string;
  status: SightingStatus;
  pickup_instructions: string;
  dropoff_instructions: string;
  created_at: string;
  verified_at?: string;
}

export interface HelpDeskReply {
  id: string;
  author_id: string;
  author_role: UserRole;
  body: string;
  created_at: string;
}

export interface HelpDeskMessage {
  id: string;
  student_id: string;
  topic: MessageTopicCategory;
  related_item_id: string;
  related_item_title: string;
  urgency_slot: MessageUrgencySlot;
  body: string;
  status: 'Open' | 'Replied';
  replies: HelpDeskReply[];
  created_at: string;
}

export interface BlockedUserRecord {
  id: string;
  user_id: string;
  email: string;
  identifier?: string;
  name?: string;
  reason: string;
  blocked_by: string;
  blocked_at: string;
}

export interface AppNotification {
  id: string;
  recipient_role: UserRole;
  recipient_id?: string;
  type:
    | 'item_reported'
    | 'match_detected'
    | 'match_confirmed'
    | 'claim_submitted'
    | 'claim_approved'
    | 'claim_rejected'
    | 'sighting_reported'
    | 'match_verified_handover'
    | 'message_received'
    | 'message_replied'
    | 'item_returned'
    | 'item_resolved'
    | 'item_archived';
  title: string;
  message: string;
  item_id?: string;
  claim_id?: string;
  read: boolean;
  created_at: string;
}

export interface ApplicationSettings {
  initialized: boolean;
  demoVersion: string;
  language?: LanguageCode;
  theme?: ThemeMode;
  lastResetAt?: string;
  lastAutoArchiveAt?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
}

export interface StorageResult<T = void> {
  ok: boolean;
  data?: T;
  error?: string;
  isQuotaError?: boolean;
}
