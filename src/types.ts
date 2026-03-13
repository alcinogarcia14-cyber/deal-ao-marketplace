export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  avatar?: string;
  role: 'user' | 'admin';
  is_verified: boolean;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon: string;
}

export interface Ad {
  id: number;
  user_id: number;
  category_id: number;
  category_name: string;
  user_name: string;
  user_avatar?: string;
  user_joined?: string;
  user_verified?: boolean;
  title: string;
  description: string;
  price: number;
  location: string;
  latitude?: number;
  longitude?: number;
  status: 'pending' | 'active' | 'rejected' | 'sold';
  is_featured: boolean;
  is_afilhado: boolean;
  type: 'ebook' | 'video' | 'course' | 'software' | 'audio';
  content_url?: string;
  preview_url?: string;
  views: number;
  created_at: string;
  thumbnail?: string;
  images?: string[];
}

export interface Purchase {
  id: number;
  user_id: number;
  ad_id: number;
  amount: number;
  created_at: string;
  ad_title?: string;
  ad_thumbnail?: string;
}

export interface Message {
  id: number;
  sender_id: number;
  receiver_id: number;
  ad_id: number;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface Conversation {
  other_user_id: number;
  other_user_name: string;
  ad_id: number;
  ad_title: string;
}

export interface Payment {
  id: number;
  user_id: number;
  ad_id?: number;
  amount: number;
  reference: string;
  method: 'unitel_money' | 'multicaixa' | 'mpesa';
  status: 'pending' | 'confirmed' | 'rejected';
  proof_url?: string;
  created_at: string;
}
