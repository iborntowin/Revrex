import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nwatwxrwggveyzfrqfxq.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im53YXR3eHJ3Z2d2ZXl6ZnJxZnhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4NDc2OTgsImV4cCI6MjA3NTQyMzY5OH0.5_ZYbzrzwDcM0odtfANNgzXTPtaOy-ZtFZ6UjNt4Sj8';

console.log('🔧 Initializing Supabase Client');
console.log('  🌐 URL:', supabaseUrl);
console.log('  🔑 Key:', supabaseAnonKey.substring(0, 30) + '...');

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

console.log('✅ Supabase client created successfully');

// Test connection
supabase.auth.getSession().then(({ data, error }) => {
  if (error) {
    console.error('❌ Supabase connection test failed:', error.message);
  } else {
    console.log('✅ Supabase connection test successful');
    console.log('  Session:', data.session ? 'Active' : 'None');
  }
});


// Auth helpers
export const signUp = async (email: string, password: string, metadata: any) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: metadata
    }
  });
  
  return { data, error };
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  
  return { data, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const resetPassword = async (email: string) => {
  const { data, error } = await supabase.auth.resetPasswordForEmail(email);
  return { data, error };
};

// Profile helpers
export const getProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
    
  return { data, error };
};

export const updateProfile = async (userId: string, updates: any) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId);
    
  return { data, error };
};

// Partner helpers
export const getPartnerProfile = async (partnerId: string) => {
  const { data, error } = await supabase
    .from('scrapyard_partners')
    .select('*')
    .eq('partner_id', partnerId)
    .single();
    
  return { data, error };
};

export const updatePartnerProfile = async (partnerId: string, updates: any) => {
  const { data, error } = await supabase
    .from('scrapyard_partners')
    .update(updates)
    .eq('partner_id', partnerId);
    
  return { data, error };
};

// Car helpers
export const getCars = async (partnerId?: string) => {
  let query = supabase
    .from('cars')
    .select(`
      *,
      model:car_models(*, manufacturer:manufacturers(*)),
      partner:scrapyard_partners(*)
    `);
    
  if (partnerId) {
    query = query.eq('partner_id', partnerId);
  }
  
  const { data, error } = await query;
  return { data, error };
};

export const getCar = async (carId: string) => {
  const { data, error } = await supabase
    .from('cars')
    .select(`
      *,
      model:car_models(*, manufacturer:manufacturers(*)),
      partner:scrapyard_partners(*),
      photos:car_photos(*)
    `)
    .eq('car_id', carId)
    .single();
    
  return { data, error };
};

export const createCar = async (carData: any) => {
  const { data, error } = await supabase
    .from('cars')
    .insert(carData)
    .select()
    .single();
    
  return { data, error };
};

export const updateCar = async (carId: string, updates: any) => {
  const { data, error } = await supabase
    .from('cars')
    .update(updates)
    .eq('car_id', carId)
    .select()
    .single();
    
  return { data, error };
};

// Part helpers
export const getParts = async (filters: any = {}) => {
  let query = supabase
    .from('parts')
    .select(`
      *,
      category:part_categories(*),
      car:cars(*, model:car_models(*, manufacturer:manufacturers(*))),
      partner:scrapyard_partners(*),
      photos:part_photos(*)
    `)
    .eq('availability_status', 'available');
    
  // Apply filters
  if (filters.category_id) {
    query = query.eq('category_id', filters.category_id);
  }
  
  if (filters.min_price) {
    query = query.gte('price', filters.min_price);
  }
  
  if (filters.max_price) {
    query = query.lte('price', filters.max_price);
  }
  
  if (filters.condition) {
    query = query.eq('condition', filters.condition);
  }
  
  if (filters.search_text) {
    query = query.textSearch('search_vector', filters.search_text);
  }
  
  const { data, error } = await query;
  return { data, error };
};

export const getPart = async (partId: string) => {
  const { data, error } = await supabase
    .from('parts')
    .select(`
      *,
      category:part_categories(*),
      car:cars(*, model:car_models(*, manufacturer:manufacturers(*))),
      partner:scrapyard_partners(*),
      photos:part_photos(*)
    `)
    .eq('part_id', partId)
    .single();
    
  return { data, error };
};

export const createPart = async (partData: any) => {
  const { data, error } = await supabase
    .from('parts')
    .insert(partData)
    .select()
    .single();
    
  return { data, error };
};

export const updatePart = async (partId: string, updates: any) => {
  const { data, error } = await supabase
    .from('parts')
    .update(updates)
    .eq('part_id', partId)
    .select()
    .single();
    
  return { data, error };
};

// Category helpers
export const getCategories = async () => {
  const { data, error } = await supabase
    .from('part_categories')
    .select('*')
    .eq('is_active', true)
    .order('display_order');
    
  return { data, error };
};

export const getCategoriesWithChildren = async () => {
  const { data, error } = await supabase
    .from('part_categories')
    .select('*')
    .eq('is_active', true)
    .is('parent_id', null)
    .order('display_order');
    
  if (data) {
    // Get children for each category
    for (const category of data) {
      const { data: children } = await supabase
        .from('part_categories')
        .select('*')
        .eq('parent_id', category.category_id)
        .eq('is_active', true)
        .order('display_order');
        
      category.children = children || [];
    }
  }
    
  return { data, error };
};

// Cart helpers
export const getCartItems = async (userId: string) => {
  const { data, error } = await supabase
    .from('cart_items')
    .select(`
      *,
      part:parts(*, category:part_categories(*), car:cars(*, model:car_models(*, manufacturer:manufacturers(*))))
    `)
    .eq('user_id', userId);
    
  return { data, error };
};

export const addToCart = async (userId: string, partId: string, quantity: number = 1) => {
  const { data, error } = await supabase
    .from('cart_items')
    .upsert({
      user_id: userId,
      part_id: partId,
      quantity
    })
    .select()
    .single();
    
  return { data, error };
};

export const updateCartItem = async (cartItemId: string, quantity: number) => {
  const { data, error } = await supabase
    .from('cart_items')
    .update({ quantity })
    .eq('id', cartItemId)
    .select()
    .single();
    
  return { data, error };
};

export const removeFromCart = async (cartItemId: string) => {
  const { error } = await supabase
    .from('cart_items')
    .delete()
    .eq('id', cartItemId);
    
  return { error };
};

export const clearCart = async (userId: string) => {
  const { error } = await supabase
    .from('cart_items')
    .delete()
    .eq('user_id', userId);
    
  return { error };
};

// Order helpers
export const getOrders = async (userId: string, isCustomer: boolean = true) => {
  let query = supabase
    .from('orders')
    .select(`
      *,
      items:order_items(*, part:parts(*, category:part_categories(*), car:cars(*, model:car_models(*, manufacturer:manufacturers(*)))),
      partner:scrapyard_partners(*)
    `);
    
  if (isCustomer) {
    query = query.eq('customer_id', userId);
  } else {
    query = query.eq('partner_id', userId);
  }
    
  const { data, error } = await query.order('created_at', { ascending: false });
  return { data, error };
};

export const createOrder = async (orderData: any, orderItems: any[]) => {
  // Start a transaction
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert(orderData)
    .select()
    .single();
    
  if (orderError) {
    return { data: null, error: orderError };
  }
  
  // Insert order items
  const itemsWithOrderId = orderItems.map(item => ({
    ...item,
    order_id: order.order_id
  }));
  
  const { data: items, error: itemsError } = await supabase
    .from('order_items')
    .insert(itemsWithOrderId)
    .select();
    
  if (itemsError) {
    return { data: null, error: itemsError };
  }
  
  return { data: { ...order, items }, error: null };
};

export const updateOrderStatus = async (orderId: string, status: string) => {
  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('order_id', orderId)
    .select()
    .single();
    
  return { data, error };
};

// Review helpers
export const getReviews = async (partId?: string) => {
  let query = supabase
    .from('reviews')
    .select(`
      *,
      user:profiles(*)
    `)
    .order('created_at', { ascending: false });
    
  if (partId) {
    query = query.eq('part_id', partId);
  }
    
  const { data, error } = await query;
  return { data, error };
};

export const createReview = async (reviewData: any) => {
  const { data, error } = await supabase
    .from('reviews')
    .insert(reviewData)
    .select()
    .single();
    
  return { data, error };
};

// Real-time subscriptions
export const subscribeToAuthChanges = (callback: (event: string, session: any) => void) => {
  return supabase.auth.onAuthStateChange(callback);
};

export const subscribeToTableChanges = (table: string, callback: (payload: any) => void) => {
  return supabase
    .channel(`${table}_changes`)
    .on('postgres_changes', { event: '*', schema: 'public', table }, callback)
    .subscribe();
};