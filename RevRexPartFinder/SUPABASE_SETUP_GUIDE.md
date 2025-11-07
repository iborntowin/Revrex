# 🗄️ Supabase Setup Guide for RevRex Part Finder

## ✅ Current Configuration

Your app is **already configured** with the correct credentials:

- **Supabase URL:** `https://nwatwxrwggveyzfrqfxq.supabase.co`
- **Anon Key:** `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (configured in `src/services/supabase.ts`)

## 🚀 Database Setup Required

To make login work, you need to set up the database schema in your Supabase project. Follow these steps:

### Step 1: Access Supabase SQL Editor

1. Go to https://supabase.com/dashboard
2. Sign in to your account
3. Select your project: `nwatwxrwggveyzfrqfxq`
4. Click **SQL Editor** in the left sidebar

### Step 2: Run Schema Scripts (In Order)

You have 3 SQL files in the `supabase_exemple` folder. Run them in this exact order:

#### 1️⃣ Create the Database Schema (FIRST)

Open `FINAL_SCHEMA.sql` and run it in the SQL Editor.

**What it does:**
- Creates all tables (profiles, scrapyard_partners, cars, parts, orders, etc.)
- Sets up user roles (admin, partner, customer)
- Creates indexes for performance
- Sets up Row Level Security (RLS) policies
- Creates helper functions
- Adds default data (part categories)

**Run this:** Copy and paste the entire `FINAL_SCHEMA.sql` file into the SQL Editor and click **Run**

#### 2️⃣ Fix Auth Trigger (SECOND)

Open `fix_auth_trigger.sql` and run it.

**What it does:**
- Creates a trigger that automatically creates a profile when a user signs up
- If the user role is "partner", it also creates a partner profile
- Creates notification preferences for the user

**Run this:** Copy and paste the entire `fix_auth_trigger.sql` file and click **Run**

#### 3️⃣ Fix RLS Policies (THIRD)

Open `fix_profiles_rls_policies.sql` and run it.

**What it does:**
- Enables Row Level Security on key tables
- Sets up policies so users can only access their own data
- Partners can manage their own cars and parts
- Customers can manage their own orders and cart

**Run this:** Copy and paste the entire `fix_profiles_rls_policies.sql` file and click **Run**

---

## 🧪 Test the Setup

After running all three scripts, test if it works:

### Method 1: Test via App

1. Make sure the Expo app is running (`npm start` in RevRexPartFinder folder)
2. Open the app on your device or emulator
3. Try to **Register** a new account:
   - Email: `test@example.com`
   - Password: `Test1234!`
   - Name: `Test User`
   - Role: `Customer`
4. If successful, you should be logged in automatically

### Method 2: Test via Supabase Dashboard

1. Go to **Authentication** → **Users** in Supabase Dashboard
2. Click **Add User** → **Create new user**
3. Fill in:
   - Email: `testpartner@example.com`
   - Password: `Partner1234!`
   - Auto Confirm User: **Yes**
   - User Metadata:
     ```json
     {
       "name": "Test Partner",
       "role": "partner"
     }
     ```
4. Click **Create user**
5. Check **Table Editor** → **profiles** to see if profile was created automatically

---

## 🔍 Troubleshooting

### Issue: "Invalid credentials" or "User not found"

**Cause:** User exists in `auth.users` but not in `profiles` table

**Fix:**
1. Go to **SQL Editor**
2. Run this query to check:
   ```sql
   SELECT au.id, au.email, p.id as profile_id, p.role
   FROM auth.users au
   LEFT JOIN public.profiles p ON p.id = au.id;
   ```
3. If profile_id is NULL, the trigger didn't run. Re-run `fix_auth_trigger.sql`
4. Manually create profile:
   ```sql
   INSERT INTO public.profiles (id, name, email, role)
   SELECT id, 
          COALESCE(raw_user_meta_data->>'name', 'User'),
          email,
          COALESCE((raw_user_meta_data->>'role')::user_role, 'customer'::user_role)
   FROM auth.users
   WHERE id NOT IN (SELECT id FROM public.profiles);
   ```

### Issue: "permission denied for table profiles"

**Cause:** RLS policies are blocking access

**Fix:**
1. Re-run `fix_profiles_rls_policies.sql`
2. Or temporarily disable RLS (NOT recommended for production):
   ```sql
   ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
   ```

### Issue: Login works but app shows "Loading..." forever

**Cause:** App can't fetch profile data after login

**Fix:**
1. Check if user has a profile:
   ```sql
   SELECT * FROM profiles WHERE id = '<user-id-here>';
   ```
2. If no profile exists, create one manually
3. Check browser/app console for error messages

---

## 📊 Database Tables Created

After setup, you'll have these tables:

### Core Tables:
- ✅ **profiles** - User profiles with roles
- ✅ **scrapyard_partners** - Partner business information

### Automotive Data:
- ✅ **manufacturers** - Car manufacturers (Toyota, Ford, etc.)
- ✅ **car_models** - Car models (Corolla, Mustang, etc.)
- ✅ **cars** - Vehicle inventory
- ✅ **car_photos** - Car images

### Parts & Inventory:
- ✅ **part_categories** - Part categories (Engine, Brakes, etc.)
- ✅ **parts** - Parts for sale
- ✅ **part_photos** - Part images
- ✅ **part_compatibility** - Compatible vehicles
- ✅ **part_availability_matrix** - Part availability tracking

### E-commerce:
- ✅ **cart_items** - Shopping cart
- ✅ **orders** - Customer orders
- ✅ **order_items** - Order line items
- ✅ **reviews** - Product reviews
- ✅ **favorites** - User favorites

### Additional Features:
- ✅ **user_vehicles** - Customer vehicle garage
- ✅ **notification_preferences** - User notification settings
- ✅ **search_history** - Search history tracking
- ✅ **dismantling_sessions** - Car dismantling tracking

---

## 🔐 Default User Roles

The app supports 3 user roles:

### 👤 Customer (Default)
- Browse and search parts
- Add to cart and place orders
- Leave reviews
- Manage profile

### 🏪 Partner (Seller)
- Add cars to inventory
- Manage parts for sale
- Handle customer orders
- View business dashboard

### 👑 Admin
- Manage all users
- Verify partners
- System analytics
- Full access to all features

---

## 🎯 Quick Test Script

Want to quickly populate some test data? Run this in SQL Editor:

```sql
-- Create test users (profiles will be auto-created by trigger)
-- Note: You need to create these via the Auth UI or signup endpoint
-- This is just an example of what the trigger will create

-- Example: After creating user via signup, verify profile exists:
SELECT 
  u.email,
  p.name,
  p.role,
  CASE 
    WHEN p.role = 'partner' THEN sp.business_name
    ELSE NULL
  END as business_name
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
LEFT JOIN public.scrapyard_partners sp ON sp.partner_id = u.id;
```

---

## ✅ Verification Checklist

After setup, verify everything works:

- [ ] All 3 SQL scripts ran without errors
- [ ] `profiles` table exists and has RLS enabled
- [ ] `scrapyard_partners` table exists
- [ ] Trigger `on_auth_user_created` exists
- [ ] Can register new user via app
- [ ] Profile is automatically created after registration
- [ ] Can login with registered credentials
- [ ] User data loads after login (not stuck on loading screen)
- [ ] Partner users have entry in `scrapyard_partners` table

---

## 🆘 Need Help?

If you're still having issues:

1. **Check Supabase Logs:**
   - Go to **Logs** → **Postgres Logs** in Supabase Dashboard
   - Look for any errors when trying to sign up or login

2. **Check App Console:**
   - Open browser console (F12) or React Native debugger
   - Look for error messages from Supabase

3. **Verify Connection:**
   - Run this in SQL Editor:
     ```sql
     SELECT current_user, current_database();
     ```
   - Should return your database name

4. **Test Auth Endpoint:**
   - Use Postman or curl to test signup endpoint directly
   - URL: `https://nwatwxrwggveyzfrqfxq.supabase.co/auth/v1/signup`

---

## 🎉 Success!

Once setup is complete:
- ✅ Users can register and login
- ✅ Profiles are automatically created
- ✅ Role-based access works
- ✅ App displays correct screens for each role

**Your RevRex Part Finder app is now ready to use!** 🚀
