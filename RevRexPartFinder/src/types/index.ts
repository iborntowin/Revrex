export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatar_url?: string;
  role: 'admin' | 'partner' | 'customer';
  created_at: string;
  updated_at: string;
}

export interface ScrapyardPartner {
  partner_id: string;
  business_name: string;
  address?: string;
  city?: string;
  country?: string;
  phone_number?: string;
  description?: string;
  logo_url?: string;
  rating?: number;
  verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Manufacturer {
  manufacturer_id: string;
  name: string;
  logo_url?: string;
  country?: string;
  created_at: string;
}

export interface PartCategory {
  category_id: string;
  name: string;
  parent_id?: string;
  description?: string;
  icon_name?: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  children?: PartCategory[];
}

export interface CarModel {
  model_id: string;
  manufacturer_id: string;
  model_name: string;
  generation?: string;
  year_start?: number;
  year_end?: number;
  body_type?: string;
  created_at: string;
  manufacturer?: Manufacturer;
}

export interface Car {
  car_id: string;
  partner_id: string;
  model_id?: string;
  vin_number: string;
  year: number;
  engine_displacement: string;
  engine_type: 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric';
  mileage?: number;
  color?: string;
  registration_country?: string;
  condition: 'excellent' | 'good' | 'fair' | 'poor' | 'salvage';
  arrival_date: string;
  notes?: string;
  is_dismantled: boolean;
  vin_decoded?: any;
  vin_decode_source?: string;
  photo_count: number;
  has_all_required_photos: boolean;
  dismantling_progress: any;
  created_at: string;
  updated_at: string;
  model?: CarModel;
  partner?: ScrapyardPartner;
}

export interface CarPhoto {
  photo_id: string;
  car_id: string;
  photo_url: string;
  photo_type: 'front' | 'rear' | 'side_left' | 'side_right' | 'interior' | 'vin_plate' | 'dashboard' | 'engine_bay';
  sequence_order: number;
  is_blur_detected: boolean;
  blur_score?: number;
  upload_status: 'pending' | 'uploaded' | 'rejected';
  captured_at: string;
  created_at: string;
}

export interface Part {
  part_id: string;
  partner_id: string;
  car_id?: string;
  category_id: string;
  name: string;
  description?: string;
  part_number?: string;
  price: number;
  condition: 'new' | 'used' | 'refurbished';
  stock_quantity: number;
  weight_kg?: number;
  warranty_months: number;
  image_url?: string;
  is_sold: boolean;
  availability_status: 'available' | 'reserved' | 'sold' | 'unavailable';
  has_photos: boolean;
  photo_count: number;
  photo_requested: boolean;
  photo_requested_at?: string;
  photo_requested_by?: string;
  extraction_date?: string;
  extraction_notes?: string;
  part_location_on_car?: string;
  created_at: string;
  updated_at: string;
  category?: PartCategory;
  car?: Car;
  partner?: ScrapyardPartner;
}

export interface PartPhoto {
  photo_id: string;
  part_id: string;
  photo_url: string;
  is_primary: boolean;
  sequence_order: number;
  is_blur_detected: boolean;
  blur_score?: number;
  created_at: string;
}

export interface Order {
  order_id: string;
  customer_id: string;
  partner_id?: string;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total_amount: number;
  shipping_address: string;
  shipping_city: string;
  shipping_country?: string;
  phone_number: string;
  tracking_number?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  part_id: string;
  quantity: number;
  price_at_time: number;
  part_name: string;
  part_number?: string;
  created_at: string;
  part?: Part;
}

export interface Review {
  review_id: string;
  part_id: string;
  user_id: string;
  rating: number;
  comment?: string;
  helpful_count: number;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: string;
  user_id: string;
  part_id: string;
  quantity: number;
  created_at: string;
  updated_at: string;
  part?: Part;
}

export interface AuthState {
  user: User | null;
  session: any | null;
  loading: boolean;
  error: string | null;
}

export interface SearchFilters {
  manufacturer?: string;
  model?: string;
  year_start?: number;
  year_end?: number;
  engine_type?: 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric';
  category_id?: string;
  min_price?: number;
  max_price?: number;
  condition?: 'new' | 'used' | 'refurbished';
  search_text?: string;
}