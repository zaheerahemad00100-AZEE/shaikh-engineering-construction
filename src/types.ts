export type InquiryStatus = 'pending' | 'contacted' | 'completed';

export interface Inquiry {
  id?: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  createdAt: any; // Firestore Timestamp
  updatedAt?: any; // Firestore Timestamp
}

export interface AdminUser {
  uid: string;
  email: string;
  role: 'admin';
}
