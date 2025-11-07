CREATE TYPE user_role AS ENUM ('admin', 'partner', 'customer');
CREATE TYPE engine_type_enum AS ENUM ('Petrol', 'Diesel', 'Hybrid', 'Electric');
CREATE TYPE part_condition_enum AS ENUM ('new', 'used', 'refurbished');
CREATE TYPE vehicle_condition_enum AS ENUM ('excellent', 'good', 'fair', 'poor', 'salvage');
CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled');

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  avatar_url TEXT,
  role user_role DEFAULT 'customer' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE scrapyard_partners (
  partner_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  address TEXT,
  city TEXT,
  country TEXT DEFAULT 'Tunisia',
  phone_number TEXT,
  description TEXT,
  logo_url TEXT,
  rating NUMERIC(2,1) CHECK (rating >= 0 AND rating <= 5),
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE manufacturers (
  manufacturer_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  logo_url TEXT,
  country TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE part_categories (
  category_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  parent_id UUID REFERENCES part_categories(category_id) ON DELETE CASCADE,
  description TEXT,
  icon_name TEXT,
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT unique_category_name_parent UNIQUE(name, parent_id)
);

CREATE TABLE car_models (
  model_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  manufacturer_id UUID REFERENCES manufacturers(manufacturer_id) ON DELETE CASCADE,
  model_name TEXT NOT NULL,
  generation TEXT,
  year_start INT,
  year_end INT,
  body_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT unique_model_generation UNIQUE(manufacturer_id, model_name, generation)
);

CREATE TABLE cars (
  car_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID REFERENCES scrapyard_partners(partner_id) ON DELETE CASCADE NOT NULL,
  model_id UUID REFERENCES car_models(model_id) ON DELETE SET NULL,
  vin_number TEXT NOT NULL UNIQUE,
  year INT NOT NULL,
  engine_displacement TEXT NOT NULL,
  engine_type engine_type_enum NOT NULL,
  mileage INT,
  color TEXT,
  registration_country TEXT DEFAULT 'Tunisia',
  condition vehicle_condition_enum NOT NULL,
  arrival_date DATE DEFAULT CURRENT_DATE,
  notes TEXT,
  is_dismantled BOOLEAN DEFAULT FALSE,
  vin_decoded JSONB,
  vin_decode_source TEXT CHECK (vin_decode_source IN ('manual', 'api', 'ocr')),
  photo_count INT DEFAULT 0,
  has_all_required_photos BOOLEAN DEFAULT FALSE,
  dismantling_progress JSONB DEFAULT '{"total_parts_extracted":0,"parts_marked_available":0,"photos_captured":0,"started_at":null,"completed_at":null}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE car_photos (
  photo_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  car_id UUID REFERENCES cars(car_id) ON DELETE CASCADE NOT NULL,
  photo_url TEXT NOT NULL,
  photo_type TEXT NOT NULL CHECK (photo_type IN ('front','rear','side_left','side_right','interior','vin_plate','dashboard','engine_bay')),
  sequence_order INT NOT NULL,
  is_blur_detected BOOLEAN DEFAULT FALSE,
  blur_score NUMERIC(3,2) CHECK (blur_score >= 0 AND blur_score <= 1),
  upload_status TEXT DEFAULT 'pending' CHECK (upload_status IN ('pending','uploaded','rejected')),
  captured_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE parts (
  part_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID REFERENCES scrapyard_partners(partner_id) ON DELETE SET NULL NOT NULL,
  car_id UUID REFERENCES cars(car_id) ON DELETE SET NULL,
  category_id UUID REFERENCES part_categories(category_id) ON DELETE SET NULL NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  part_number TEXT,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  condition part_condition_enum NOT NULL,
  stock_quantity INT DEFAULT 1 CHECK (stock_quantity >= 0),
  weight_kg NUMERIC(10,2),
  warranty_months INT DEFAULT 0,
  image_url TEXT,
  is_sold BOOLEAN DEFAULT FALSE,
  availability_status TEXT DEFAULT 'available' CHECK (availability_status IN ('available','reserved','sold','unavailable')),
  has_photos BOOLEAN DEFAULT FALSE,
  photo_count INT DEFAULT 0,
  photo_requested BOOLEAN DEFAULT FALSE,
  photo_requested_at TIMESTAMP WITH TIME ZONE,
  photo_requested_by UUID REFERENCES auth.users(id),
  extraction_date DATE,
  extraction_notes TEXT,
  part_location_on_car TEXT,
  search_vector tsvector,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT unique_part_number_partner UNIQUE(part_number, partner_id)
);

CREATE TABLE part_photos (
  photo_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  part_id UUID REFERENCES parts(part_id) ON DELETE CASCADE NOT NULL,
  photo_url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  sequence_order INT NOT NULL DEFAULT 0,
  is_blur_detected BOOLEAN DEFAULT FALSE,
  blur_score NUMERIC(3,2) CHECK (blur_score >= 0 AND blur_score <= 1),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE part_compatibility (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  part_id UUID REFERENCES parts(part_id) ON DELETE CASCADE NOT NULL,
  model_id UUID REFERENCES car_models(model_id) ON DELETE CASCADE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(part_id, model_id)
);

CREATE TABLE dismantling_sessions (
  session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  car_id UUID REFERENCES cars(car_id) ON DELETE CASCADE NOT NULL,
  partner_id UUID REFERENCES scrapyard_partners(partner_id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress','paused','completed','cancelled')),
  current_step TEXT DEFAULT 'vin_entry' CHECK (current_step IN ('vin_entry','car_confirmation','photo_capture','part_marking','review','completed')),
  parts_marked INT DEFAULT 0,
  parts_with_photos INT DEFAULT 0,
  photos_captured INT DEFAULT 0,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE part_availability_matrix (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  car_id UUID REFERENCES cars(car_id) ON DELETE CASCADE NOT NULL,
  category_id UUID REFERENCES part_categories(category_id) ON DELETE CASCADE NOT NULL,
  is_available BOOLEAN DEFAULT FALSE,
  part_id UUID REFERENCES parts(part_id) ON DELETE SET NULL,
  estimated_price NUMERIC(10,2),
  condition part_condition_enum,
  notes TEXT,
  marked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(car_id, category_id)
);

CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  part_id UUID REFERENCES parts(part_id) ON DELETE CASCADE NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, part_id)
);

CREATE TABLE orders (
  order_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL NOT NULL,
  partner_id UUID REFERENCES scrapyard_partners(partner_id) ON DELETE SET NULL,
  status order_status DEFAULT 'pending' NOT NULL,
  total_amount NUMERIC(10,2) NOT NULL CHECK (total_amount >= 0),
  shipping_address TEXT NOT NULL,
  shipping_city TEXT NOT NULL,
  shipping_country TEXT DEFAULT 'Tunisia',
  phone_number TEXT NOT NULL,
  tracking_number TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(order_id) ON DELETE CASCADE NOT NULL,
  part_id UUID REFERENCES parts(part_id) ON DELETE SET NULL NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  price_at_time NUMERIC(10,2) NOT NULL CHECK (price_at_time >= 0),
  part_name TEXT NOT NULL,
  part_number TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE reviews (
  review_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  part_id UUID REFERENCES parts(part_id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  helpful_count INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(part_id, user_id)
);

CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  part_id UUID REFERENCES parts(part_id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, part_id)
);

CREATE TABLE user_vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  model_id UUID REFERENCES car_models(model_id) ON DELETE SET NULL,
  vin_number TEXT,
  year INT,
  nickname TEXT,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE notification_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email_notifications BOOLEAN DEFAULT TRUE,
  order_updates BOOLEAN DEFAULT TRUE,
  promotional_emails BOOLEAN DEFAULT FALSE,
  new_parts_alerts BOOLEAN DEFAULT FALSE,
  price_drop_alerts BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE search_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  search_query TEXT NOT NULL,
  filters JSONB,
  results_count INT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_scrapyard_partners_verified ON scrapyard_partners(verified);
CREATE INDEX idx_scrapyard_partners_city ON scrapyard_partners(city);
CREATE INDEX idx_manufacturers_name ON manufacturers(name);
CREATE INDEX idx_part_categories_parent_id ON part_categories(parent_id);
CREATE INDEX idx_part_categories_active ON part_categories(is_active);
CREATE INDEX idx_car_models_manufacturer_id ON car_models(manufacturer_id);
CREATE INDEX idx_car_models_model_name ON car_models(model_name);
CREATE INDEX idx_cars_partner_id ON cars(partner_id);
CREATE INDEX idx_cars_model_id ON cars(model_id);
CREATE INDEX idx_cars_vin ON cars(vin_number);
CREATE INDEX idx_cars_dismantled ON cars(is_dismantled);
CREATE INDEX idx_car_photos_car_id ON car_photos(car_id);
CREATE INDEX idx_car_photos_type ON car_photos(photo_type);
CREATE INDEX idx_car_photos_status ON car_photos(upload_status);
CREATE INDEX idx_parts_partner_id ON parts(partner_id);
CREATE INDEX idx_parts_car_id ON parts(car_id);
CREATE INDEX idx_parts_category_id ON parts(category_id);
CREATE INDEX idx_parts_name ON parts(name);
CREATE INDEX idx_parts_sold ON parts(is_sold);
CREATE INDEX idx_parts_search ON parts USING GIN(search_vector);
CREATE INDEX idx_part_photos_part_id ON part_photos(part_id);
CREATE INDEX idx_part_photos_primary ON part_photos(is_primary);
CREATE INDEX idx_part_compatibility_part_id ON part_compatibility(part_id);
CREATE INDEX idx_part_compatibility_model_id ON part_compatibility(model_id);
CREATE INDEX idx_dismantling_sessions_car ON dismantling_sessions(car_id);
CREATE INDEX idx_dismantling_sessions_partner ON dismantling_sessions(partner_id);
CREATE INDEX idx_dismantling_sessions_status ON dismantling_sessions(status);
CREATE INDEX idx_availability_matrix_car ON part_availability_matrix(car_id);
CREATE INDEX idx_availability_matrix_category ON part_availability_matrix(category_id);
CREATE INDEX idx_availability_matrix_available ON part_availability_matrix(is_available);
CREATE INDEX idx_cart_items_user_id ON cart_items(user_id);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_partner_id ON orders(partner_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_reviews_part_id ON reviews(part_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_favorites_user_id ON favorites(user_id);
CREATE INDEX idx_user_vehicles_user_id ON user_vehicles(user_id);
CREATE INDEX idx_search_history_user ON search_history(user_id);
CREATE INDEX idx_search_history_created ON search_history(created_at DESC);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE scrapyard_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE manufacturers ENABLE ROW LEVEL SECURITY;
ALTER TABLE part_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE car_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE car_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE part_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE part_compatibility ENABLE ROW LEVEL SECURITY;
ALTER TABLE dismantling_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE part_availability_matrix ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role user_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = _user_id AND role = _role); $$;

CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS user_role LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT role FROM public.profiles WHERE id = _user_id LIMIT 1; $$;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END; $$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE user_full_name TEXT; user_phone TEXT; user_email TEXT; user_avatar TEXT; user_role user_role;
BEGIN
  user_full_name := COALESCE(NEW.raw_user_meta_data->>'name',NEW.raw_user_meta_data->>'full_name',SPLIT_PART(NEW.email,'@',1));
  user_phone := COALESCE(NEW.raw_user_meta_data->>'phone','');
  user_email := NEW.email;
  user_avatar := COALESCE(NEW.raw_user_meta_data->>'avatar_url',NEW.raw_user_meta_data->>'picture');
  user_role := COALESCE((NEW.raw_user_meta_data->>'role')::user_role,'customer'::user_role);
  INSERT INTO public.profiles (id,name,phone,email,avatar_url,role) VALUES (NEW.id,user_full_name,user_phone,user_email,user_avatar,user_role) ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.notification_preferences (user_id) VALUES (NEW.id) ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END; $$;

CREATE OR REPLACE FUNCTION public.update_partner_rating(_partner_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE avg_rating NUMERIC(2,1);
BEGIN
  SELECT ROUND(AVG(r.rating)::NUMERIC,1) INTO avg_rating FROM reviews r JOIN parts p ON p.part_id = r.part_id WHERE p.partner_id = _partner_id;
  IF avg_rating IS NOT NULL THEN UPDATE scrapyard_partners SET rating = avg_rating WHERE partner_id = _partner_id; END IF;
END; $$;

CREATE OR REPLACE FUNCTION public.handle_review_rating_update()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE affected_partner_id UUID;
BEGIN
  IF TG_OP = 'DELETE' THEN SELECT partner_id INTO affected_partner_id FROM parts WHERE part_id = OLD.part_id;
  ELSE SELECT partner_id INTO affected_partner_id FROM parts WHERE part_id = NEW.part_id; END IF;
  IF affected_partner_id IS NOT NULL THEN PERFORM public.update_partner_rating(affected_partner_id); END IF;
  RETURN COALESCE(NEW,OLD);
END; $$;

CREATE OR REPLACE FUNCTION update_parts_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := setweight(to_tsvector('english',COALESCE(NEW.name,'')),'A') || setweight(to_tsvector('english',COALESCE(NEW.description,'')),'B') || setweight(to_tsvector('english',COALESCE(NEW.part_number,'')),'A');
  RETURN NEW;
END; $$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_part_photo_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE parts SET photo_count = (SELECT COUNT(*) FROM part_photos WHERE part_id = COALESCE(NEW.part_id,OLD.part_id)), has_photos = (SELECT COUNT(*) > 0 FROM part_photos WHERE part_id = COALESCE(NEW.part_id,OLD.part_id)) WHERE part_id = COALESCE(NEW.part_id,OLD.part_id);
  RETURN COALESCE(NEW,OLD);
END; $$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_car_photo_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE cars SET photo_count = (SELECT COUNT(*) FROM car_photos WHERE car_id = COALESCE(NEW.car_id,OLD.car_id)), has_all_required_photos = (SELECT COUNT(DISTINCT photo_type) >= 7 FROM car_photos WHERE car_id = COALESCE(NEW.car_id,OLD.car_id) AND upload_status = 'uploaded') WHERE car_id = COALESCE(NEW.car_id,OLD.car_id);
  RETURN COALESCE(NEW,OLD);
END; $$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION search_parts_by_car(_manufacturer_name TEXT DEFAULT NULL,_model_name TEXT DEFAULT NULL,_year_start INT DEFAULT NULL,_year_end INT DEFAULT NULL,_engine_type engine_type_enum DEFAULT NULL,_category_id UUID DEFAULT NULL,_min_price NUMERIC DEFAULT NULL,_max_price NUMERIC DEFAULT NULL,_condition part_condition_enum DEFAULT NULL,_search_text TEXT DEFAULT NULL)
RETURNS TABLE (part_id UUID,name TEXT,price NUMERIC,condition part_condition_enum,manufacturer TEXT,model TEXT,year INT,engine_displacement TEXT,has_photos BOOLEAN,photo_count INT) AS $$
BEGIN
  RETURN QUERY SELECT DISTINCT p.part_id,p.name,p.price,p.condition,m.name AS manufacturer,cm.model_name AS model,c.year,c.engine_displacement,p.has_photos,p.photo_count FROM parts p LEFT JOIN cars c ON c.car_id = p.car_id LEFT JOIN car_models cm ON cm.model_id = c.model_id LEFT JOIN manufacturers m ON m.manufacturer_id = cm.manufacturer_id WHERE (_manufacturer_name IS NULL OR m.name ILIKE '%' || _manufacturer_name || '%') AND (_model_name IS NULL OR cm.model_name ILIKE '%' || _model_name || '%') AND (_year_start IS NULL OR c.year >= _year_start) AND (_year_end IS NULL OR c.year <= _year_end) AND (_engine_type IS NULL OR c.engine_type = _engine_type) AND (_category_id IS NULL OR p.category_id = _category_id) AND (_min_price IS NULL OR p.price >= _min_price) AND (_max_price IS NULL OR p.price <= _max_price) AND (_condition IS NULL OR p.condition = _condition) AND (_search_text IS NULL OR p.search_vector @@ plainto_tsquery('english',_search_text)) AND p.availability_status = 'available' ORDER BY p.created_at DESC;
END; $$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION get_car_available_parts(_car_id UUID)
RETURNS TABLE (category_name TEXT,subcategory_name TEXT,is_available BOOLEAN,part_count INT,estimated_price NUMERIC) AS $$
BEGIN
  RETURN QUERY SELECT pc.name AS category_name,sc.name AS subcategory_name,COALESCE(pam.is_available,FALSE) AS is_available,COUNT(p.part_id)::INT AS part_count,COALESCE(pam.estimated_price,AVG(p.price)) AS estimated_price FROM part_categories pc LEFT JOIN part_categories sc ON sc.parent_id = pc.category_id LEFT JOIN part_availability_matrix pam ON pam.category_id = COALESCE(sc.category_id,pc.category_id) AND pam.car_id = _car_id LEFT JOIN parts p ON p.car_id = _car_id AND p.category_id = COALESCE(sc.category_id,pc.category_id) WHERE pc.parent_id IS NULL AND pc.is_active = TRUE GROUP BY pc.name,sc.name,pam.is_available,pam.estimated_price ORDER BY pc.display_order,sc.display_order;
END; $$ LANGUAGE plpgsql STABLE;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
CREATE TRIGGER set_updated_at_profiles BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_scrapyard_partners BEFORE UPDATE ON scrapyard_partners FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_cars BEFORE UPDATE ON cars FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_parts BEFORE UPDATE ON parts FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_cart_items BEFORE UPDATE ON cart_items FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_orders BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_reviews BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_user_vehicles BEFORE UPDATE ON user_vehicles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_notification_preferences BEFORE UPDATE ON notification_preferences FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_dismantling_sessions BEFORE UPDATE ON dismantling_sessions FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_availability_matrix BEFORE UPDATE ON part_availability_matrix FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_partner_rating_on_review AFTER INSERT OR UPDATE OR DELETE ON reviews FOR EACH ROW EXECUTE FUNCTION public.handle_review_rating_update();
CREATE TRIGGER parts_search_vector_update BEFORE INSERT OR UPDATE ON parts FOR EACH ROW EXECUTE FUNCTION update_parts_search_vector();
CREATE TRIGGER update_photo_count_on_part_photo_change AFTER INSERT OR DELETE ON part_photos FOR EACH ROW EXECUTE FUNCTION update_part_photo_count();
CREATE TRIGGER update_car_photo_count_on_change AFTER INSERT OR UPDATE OR DELETE ON car_photos FOR EACH ROW EXECUTE FUNCTION update_car_photo_count();

CREATE POLICY "Users view own profile" ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users insert own profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Admins view all profiles" ON profiles FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Partners view own data" ON scrapyard_partners FOR SELECT TO authenticated USING (auth.uid() = partner_id);
CREATE POLICY "Partners insert own data" ON scrapyard_partners FOR INSERT TO authenticated WITH CHECK (auth.uid() = partner_id);
CREATE POLICY "Partners update own data" ON scrapyard_partners FOR UPDATE TO authenticated USING (auth.uid() = partner_id);
CREATE POLICY "View verified partners" ON scrapyard_partners FOR SELECT TO authenticated USING (verified = TRUE);
CREATE POLICY "Admins manage all partners" ON scrapyard_partners FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "View manufacturers" ON manufacturers FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Admins manage manufacturers" ON manufacturers FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "View car models" ON car_models FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Admins manage car models" ON car_models FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "View active categories" ON part_categories FOR SELECT TO authenticated USING (is_active = TRUE);
CREATE POLICY "Admins manage categories" ON part_categories FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Partners view all categories" ON part_categories FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'partner'));
CREATE POLICY "Partners view own cars" ON cars FOR SELECT TO authenticated USING (auth.uid() = partner_id);
CREATE POLICY "Partners manage own cars" ON cars FOR ALL TO authenticated USING (auth.uid() = partner_id);
CREATE POLICY "View all cars" ON cars FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Admins manage all cars" ON cars FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Partners view own car photos" ON car_photos FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM cars WHERE cars.car_id = car_photos.car_id AND cars.partner_id = auth.uid()));
CREATE POLICY "Partners manage own car photos" ON car_photos FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM cars WHERE cars.car_id = car_photos.car_id AND cars.partner_id = auth.uid()));
CREATE POLICY "Everyone view car photos" ON car_photos FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Admins manage all car photos" ON car_photos FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "View all parts" ON parts FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Partners manage own parts" ON parts FOR ALL TO authenticated USING (auth.uid() = partner_id);
CREATE POLICY "Admins manage all parts" ON parts FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Everyone view part photos" ON part_photos FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Partners manage own part photos" ON part_photos FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM parts WHERE parts.part_id = part_photos.part_id AND parts.partner_id = auth.uid()));
CREATE POLICY "Admins manage all part photos" ON part_photos FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "View part compatibility" ON part_compatibility FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Partners manage own part compatibility" ON part_compatibility FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM parts WHERE parts.part_id = part_compatibility.part_id AND parts.partner_id = auth.uid()));
CREATE POLICY "Admins manage all compatibility" ON part_compatibility FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Partners view own sessions" ON dismantling_sessions FOR SELECT TO authenticated USING (auth.uid() = partner_id);
CREATE POLICY "Partners manage own sessions" ON dismantling_sessions FOR ALL TO authenticated USING (auth.uid() = partner_id);
CREATE POLICY "Admins view all sessions" ON dismantling_sessions FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Everyone view availability" ON part_availability_matrix FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Partners manage own availability" ON part_availability_matrix FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM cars WHERE cars.car_id = part_availability_matrix.car_id AND cars.partner_id = auth.uid()));
CREATE POLICY "Admins manage all availability" ON part_availability_matrix FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Users manage own cart" ON cart_items FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Customers view own orders" ON orders FOR SELECT TO authenticated USING (auth.uid() = customer_id);
CREATE POLICY "Partners view their orders" ON orders FOR SELECT TO authenticated USING (auth.uid() = partner_id);
CREATE POLICY "Customers create orders" ON orders FOR INSERT TO authenticated WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Partners update their orders" ON orders FOR UPDATE TO authenticated USING (auth.uid() = partner_id);
CREATE POLICY "Admins manage all orders" ON orders FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "View order items if can view order" ON order_items FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM orders WHERE orders.order_id = order_items.order_id AND (orders.customer_id = auth.uid() OR orders.partner_id = auth.uid() OR public.has_role(auth.uid(),'admin'))));
CREATE POLICY "Customers create order items" ON order_items FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM orders WHERE orders.order_id = order_items.order_id AND orders.customer_id = auth.uid()));
CREATE POLICY "View all reviews" ON reviews FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Users create reviews" ON reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own reviews" ON reviews FOR ALL TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins manage all reviews" ON reviews FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Users manage own favorites" ON favorites FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own vehicles" ON user_vehicles FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own notification preferences" ON notification_preferences FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own search history" ON search_history FOR ALL TO authenticated USING (auth.uid() = user_id);

INSERT INTO part_categories (name,parent_id,description,icon_name,display_order) VALUES
('Engine',NULL,'Engine components and related parts','engine',1),
('Transmission',NULL,'Gearbox and transmission parts','transmission',2),
('Brakes',NULL,'Brake system components','brake',3),
('Suspension',NULL,'Suspension and steering parts','suspension',4),
('Electrical',NULL,'Electrical and electronic components','electrical',5),
('Body Parts',NULL,'Exterior and interior body parts','body',6),
('Lighting',NULL,'Headlights, taillights, and indicators','light',7),
('Cooling System',NULL,'Radiators, fans, and cooling parts','cooling',8),
('Exhaust System',NULL,'Exhaust pipes, mufflers, and catalytic converters','exhaust',9),
('Interior',NULL,'Seats, dashboard, and interior trim','interior',10),
('Wheels & Tires',NULL,'Wheels, rims, and tire accessories','wheel',11),
('Accessories',NULL,'Car accessories and add-ons','accessories',12);

INSERT INTO part_categories (name,parent_id,description,display_order)
SELECT 'Engine Block',category_id,'Complete engine blocks',1 FROM part_categories WHERE name='Engine' AND parent_id IS NULL UNION ALL
SELECT 'Cylinder Head',category_id,'Cylinder heads and gaskets',2 FROM part_categories WHERE name='Engine' AND parent_id IS NULL UNION ALL
SELECT 'Pistons & Rings',category_id,'Pistons, rings, and connecting rods',3 FROM part_categories WHERE name='Engine' AND parent_id IS NULL UNION ALL
SELECT 'Turbocharger',category_id,'Turbochargers and superchargers',4 FROM part_categories WHERE name='Engine' AND parent_id IS NULL UNION ALL
SELECT 'Oil Pump',category_id,'Oil pumps and filters',5 FROM part_categories WHERE name='Engine' AND parent_id IS NULL UNION ALL
SELECT 'Timing Belt/Chain',category_id,'Timing belts, chains, and tensioners',6 FROM part_categories WHERE name='Engine' AND parent_id IS NULL;

INSERT INTO part_categories (name,parent_id,description,display_order)
SELECT 'Alternator',category_id,'Alternators and generators',1 FROM part_categories WHERE name='Electrical' AND parent_id IS NULL UNION ALL
SELECT 'Starter Motor',category_id,'Starter motors',2 FROM part_categories WHERE name='Electrical' AND parent_id IS NULL UNION ALL
SELECT 'Battery',category_id,'Car batteries',3 FROM part_categories WHERE name='Electrical' AND parent_id IS NULL UNION ALL
SELECT 'Wiring Harness',category_id,'Wiring harnesses and connectors',4 FROM part_categories WHERE name='Electrical' AND parent_id IS NULL UNION ALL
SELECT 'ECU',category_id,'Engine control units',5 FROM part_categories WHERE name='Electrical' AND parent_id IS NULL UNION ALL
SELECT 'Sensors',category_id,'Various sensors (O2, ABS, etc.)',6 FROM part_categories WHERE name='Electrical' AND parent_id IS NULL;

INSERT INTO part_categories (name,parent_id,description,display_order)
SELECT 'Doors',category_id,'Front, rear, and sliding doors',1 FROM part_categories WHERE name='Body Parts' AND parent_id IS NULL UNION ALL
SELECT 'Hood',category_id,'Engine hood/bonnet',2 FROM part_categories WHERE name='Body Parts' AND parent_id IS NULL UNION ALL
SELECT 'Fenders',category_id,'Front and rear fenders',3 FROM part_categories WHERE name='Body Parts' AND parent_id IS NULL UNION ALL
SELECT 'Bumpers',category_id,'Front and rear bumpers',4 FROM part_categories WHERE name='Body Parts' AND parent_id IS NULL UNION ALL
SELECT 'Trunk/Boot',category_id,'Trunk lids and hatches',5 FROM part_categories WHERE name='Body Parts' AND parent_id IS NULL UNION ALL
SELECT 'Mirrors',category_id,'Side and rear-view mirrors',6 FROM part_categories WHERE name='Body Parts' AND parent_id IS NULL;

INSERT INTO part_categories (name,parent_id,description,display_order)
SELECT 'Seats',category_id,'Front and rear seats',1 FROM part_categories WHERE name='Interior' AND parent_id IS NULL UNION ALL
SELECT 'Dashboard',category_id,'Dashboard and instrument cluster',2 FROM part_categories WHERE name='Interior' AND parent_id IS NULL UNION ALL
SELECT 'Steering Wheel',category_id,'Steering wheels and airbags',3 FROM part_categories WHERE name='Interior' AND parent_id IS NULL UNION ALL
SELECT 'Center Console',category_id,'Center console and cup holders',4 FROM part_categories WHERE name='Interior' AND parent_id IS NULL UNION ALL
SELECT 'Door Panels',category_id,'Interior door panels and trim',5 FROM part_categories WHERE name='Interior' AND parent_id IS NULL UNION ALL
SELECT 'Carpet & Floor Mats',category_id,'Carpets and floor mats',6 FROM part_categories WHERE name='Interior' AND parent_id IS NULL;

INSERT INTO part_categories (name,parent_id,description,display_order)
SELECT 'Audio System',category_id,'Radios, speakers, and amplifiers',1 FROM part_categories WHERE name='Accessories' AND parent_id IS NULL UNION ALL
SELECT 'Navigation',category_id,'GPS and navigation systems',2 FROM part_categories WHERE name='Accessories' AND parent_id IS NULL UNION ALL
SELECT 'Climate Control',category_id,'AC controls and vents',3 FROM part_categories WHERE name='Accessories' AND parent_id IS NULL UNION ALL
SELECT 'Buttons & Switches',category_id,'Window switches, buttons, knobs',4 FROM part_categories WHERE name='Accessories' AND parent_id IS NULL UNION ALL
SELECT 'Storage',category_id,'Storage boxes and organizers',5 FROM part_categories WHERE name='Accessories' AND parent_id IS NULL UNION ALL
SELECT 'Roof Racks',category_id,'Roof racks and cargo carriers',6 FROM part_categories WHERE name='Accessories' AND parent_id IS NULL;
