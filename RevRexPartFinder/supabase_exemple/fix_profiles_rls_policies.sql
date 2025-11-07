-- Fix RLS Policies for Profiles Table
-- This enables authenticated users to read and update their own profiles

-- Enable RLS on profiles table (if not already enabled)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;

-- Allow users to SELECT their own profile
CREATE POLICY "Users can view their own profile"
ON profiles
FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- Allow users to UPDATE their own profile
CREATE POLICY "Users can update their own profile"
ON profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Allow users to INSERT their own profile (needed for signup)
CREATE POLICY "Users can insert their own profile"
ON profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;

-- Also add policies for cars table (for later use)
-- Note: cars table uses partner_id which references scrapyard_partners
-- scrapyard_partners.partner_id directly references auth.users(id)
ALTER TABLE cars ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Partners can view their own cars" ON cars;
DROP POLICY IF EXISTS "Partners can insert their own cars" ON cars;
DROP POLICY IF EXISTS "Partners can update their own cars" ON cars;
DROP POLICY IF EXISTS "Partners can delete their own cars" ON cars;

-- Partners can view their own cars (through scrapyard_partners link)
CREATE POLICY "Partners can view their own cars"
ON cars
FOR SELECT
TO authenticated
USING (
  partner_id IN (
    SELECT partner_id FROM scrapyard_partners 
    WHERE partner_id = auth.uid()
  )
);

-- Partners can insert their own cars
CREATE POLICY "Partners can insert their own cars"
ON cars
FOR INSERT
TO authenticated
WITH CHECK (
  partner_id IN (
    SELECT partner_id FROM scrapyard_partners 
    WHERE partner_id = auth.uid()
  )
);

-- Partners can update their own cars
CREATE POLICY "Partners can update their own cars"
ON cars
FOR UPDATE
TO authenticated
USING (
  partner_id IN (
    SELECT partner_id FROM scrapyard_partners 
    WHERE partner_id = auth.uid()
  )
)
WITH CHECK (
  partner_id IN (
    SELECT partner_id FROM scrapyard_partners 
    WHERE partner_id = auth.uid()
  )
);

-- Partners can delete their own cars
CREATE POLICY "Partners can delete their own cars"
ON cars
FOR DELETE
TO authenticated
USING (
  partner_id IN (
    SELECT partner_id FROM scrapyard_partners 
    WHERE partner_id = auth.uid()
  )
);

GRANT SELECT, INSERT, UPDATE, DELETE ON cars TO authenticated;

-- Also add policies for scrapyard_partners table
-- Note: partner_id is the primary key and references auth.users(id)
ALTER TABLE scrapyard_partners ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Partners can view their own partner profile" ON scrapyard_partners;
DROP POLICY IF EXISTS "Partners can update their own partner profile" ON scrapyard_partners;

CREATE POLICY "Partners can view their own partner profile"
ON scrapyard_partners
FOR SELECT
TO authenticated
USING (auth.uid() = partner_id);

CREATE POLICY "Partners can update their own partner profile"
ON scrapyard_partners
FOR UPDATE
TO authenticated
USING (auth.uid() = partner_id)
WITH CHECK (auth.uid() = partner_id);

GRANT SELECT, UPDATE ON scrapyard_partners TO authenticated;
