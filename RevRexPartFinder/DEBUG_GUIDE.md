# 🔍 Debug Mode Enabled - Login & Signup Testing

## ✅ What I Added

I've added **comprehensive debugging** to your login and signup functionality to help identify any issues with Supabase connectivity.

---

## 🛠️ Debug Features Added

### 1. **Login Screen** (`LoginScreen.tsx`)
- ✅ Console logging for every step of login process
- ✅ Visual debug panel showing current status
- ✅ **Test Connection Button** - Test Supabase connectivity before login
- ✅ Detailed error messages with context
- ✅ Step-by-step execution logging

### 2. **Register Screen** (`RegisterScreen.tsx`)
- ✅ Console logging for registration process
- ✅ Visual debug panel showing registration status
- ✅ Validation step logging
- ✅ Detailed error messages
- ✅ User metadata logging

### 3. **Auth Context** (`AuthContext.tsx`)
- ✅ Deep logging of Supabase API calls
- ✅ Response data inspection
- ✅ Error details (message, status code)
- ✅ Session creation confirmation
- ✅ User metadata inspection

### 4. **Supabase Service** (`supabase.ts`)
- ✅ Connection initialization logging
- ✅ Automatic connection test on startup
- ✅ Configuration verification

---

## 🧪 How to Test

### Step 1: Check Console on App Start

When you open the app, you should see in the console:

```
🔧 Initializing Supabase Client
  🌐 URL: https://nwatwxrwggveyzfrqfxq.supabase.co
  🔑 Key: eyJhbGciOiJIUzI1NiIsInR5cCI6Ik...
✅ Supabase client created successfully
✅ Supabase connection test successful
  Session: None
```

**If you see this** → Supabase connection is working ✅

**If you see errors** → There's a connectivity issue ❌

---

### Step 2: Test Connection Button

On the Login screen, you'll now see a green button:

**🧪 Test Supabase Connection**

**Click this button** to manually test if your app can reach Supabase.

**Expected Results:**
- ✅ Success: "Successfully connected to Supabase!"
- ❌ Failure: Shows specific error message

---

### Step 3: Try to Register

1. Click **"Sign Up"** on login screen
2. Fill in the form:
   - **Name:** Test User
   - **Email:** test@example.com
   - **Password:** Test1234!
   - **Confirm Password:** Test1234!
   - **Role:** Customer
3. Click **"Create Account"**

**Watch the console for:**

```
🟢 REGISTRATION ATTEMPT STARTED
📝 Registration Details:
  📧 Email: test@example.com
  👤 Name: Test User
  🎭 Role: customer
  🔑 Password length: 9
🚀 Calling signUp function...
🟢 AuthContext.signUp() called
🌐 Calling Supabase auth.signUp...
📥 Supabase signup response received
```

**Possible Outcomes:**

#### ✅ Success:
```
✅ User created successfully
  User ID: <uuid>
  Email: test@example.com
✅ Session created (auto-login)
```
→ **User registered and logged in!**

#### ⚠️ Database Not Setup:
```
❌ SIGNUP ERROR: {error details}
  Message: relation "public.profiles" does not exist
```
→ **Need to run SQL scripts in Supabase** (see SUPABASE_SETUP_GUIDE.md)

#### ❌ Connection Error:
```
❌ SIGNUP ERROR: {error details}
  Message: Failed to fetch / Network error
```
→ **Check internet connection or Supabase URL**

#### ⚠️ Validation Error:
```
❌ SIGNUP ERROR: {error details}
  Message: User already registered
```
→ **Email already exists, try different email**

---

### Step 4: Try to Login

1. On Login screen, enter credentials
2. Click **"Sign In"**

**Watch the console for:**

```
🔵 LOGIN ATTEMPT STARTED
📧 Email: test@example.com
🔑 Password length: 9
🚀 Calling signIn function...
🔵 AuthContext.signIn() called
🌐 Calling Supabase auth.signInWithPassword...
📥 Supabase response received
```

**Possible Outcomes:**

#### ✅ Success:
```
✅ Session created successfully
  User ID: <uuid>
  Email: test@example.com
```
→ **Login successful!**

#### ❌ Wrong Credentials:
```
❌ LOGIN ERROR: Invalid login credentials
```
→ **Wrong email/password or user doesn't exist**

#### ⚠️ Profile Not Found:
```
✅ Session created successfully
⚠️ Profile fetch failed: relation "public.profiles" does not exist
```
→ **Need to run SQL scripts in Supabase**

---

## 📊 Debug Panel on Screen

You'll see a blue debug panel on both Login and Register screens:

```
🔍 Debug: Starting login...
```

This updates in real-time showing you:
- Current operation status
- Success/failure messages
- Error details if something goes wrong

---

## 🔍 Console Output Guide

### What Each Emoji Means:

- 🔵 **Blue Circle** = Login process
- 🟢 **Green Circle** = Registration process
- 📧 **Email** = Email address being used
- 🔑 **Key** = Password info (length only, never shown)
- 👤 **Person** = User name
- 🎭 **Theater Mask** = User role
- 🌐 **Globe** = Supabase API call
- 📥 **Inbox** = Response received
- ✅ **Check Mark** = Success
- ❌ **X Mark** = Error
- ⚠️ **Warning** = Caution/Important info
- 💥 **Explosion** = Exception/Crash
- 🧪 **Test Tube** = Connection test
- 🔧 **Wrench** = Configuration
- 🚀 **Rocket** = Process starting

---

## 🐛 Common Issues & Solutions

### Issue 1: "relation 'public.profiles' does not exist"

**Cause:** Database tables haven't been created yet

**Solution:**
1. Go to https://supabase.com/dashboard
2. Select your project
3. Go to SQL Editor
4. Run these scripts in order:
   - `supabase_exemple/FINAL_SCHEMA.sql`
   - `supabase_exemple/fix_auth_trigger.sql`
   - `supabase_exemple/fix_profiles_rls_policies.sql`

**See:** `SUPABASE_SETUP_GUIDE.md` for detailed instructions

---

### Issue 2: "Failed to fetch" or Network Error

**Cause:** Can't reach Supabase server

**Possible Solutions:**
- Check internet connection
- Check if Supabase project is active
- Verify URL is correct: `https://nwatwxrwggveyzfrqfxq.supabase.co`
- Check firewall/antivirus blocking

---

### Issue 3: Connection test succeeds but login fails

**Cause:** Database tables exist but auth trigger isn't working

**Solution:**
- Re-run `fix_auth_trigger.sql` from `supabase_exemple` folder
- Check trigger exists:
  ```sql
  SELECT tgname FROM pg_trigger WHERE tgname = 'on_auth_user_created';
  ```

---

### Issue 4: User created but stuck on loading screen

**Cause:** Profile fetch is failing after login

**Debug Steps:**
1. Check console for profile fetch errors
2. Verify profile was created in Supabase:
   ```sql
   SELECT * FROM profiles WHERE email = 'test@example.com';
   ```
3. If no profile exists, trigger didn't run - see Issue 3

---

### Issue 5: "User already registered"

**Cause:** Email is already in use

**Solution:**
- Use a different email
- Or delete existing user from Supabase Dashboard:
  - Go to Authentication → Users
  - Find and delete the user
  - Also delete from `profiles` table

---

## 📱 How to View Console Output

### For React Native / Expo:

**Option 1: Expo DevTools**
- Press `j` in the terminal where `npm start` is running
- Opens browser with console output

**Option 2: React Native Debugger**
- Press `Cmd+D` (iOS) or `Cmd+M` (Android)
- Select "Debug"
- Open Chrome at `chrome://inspect`

**Option 3: Terminal Output**
- Console logs appear directly in the terminal where you ran `npm start`

---

## ✅ Success Checklist

When everything is working, you should see:

1. **On App Start:**
   - [x] Supabase client initialization
   - [x] Connection test successful

2. **On Registration:**
   - [x] All validation passes
   - [x] Supabase signup call succeeds
   - [x] User created with ID
   - [x] Session created (auto-login)
   - [x] Profile automatically created in database
   - [x] Redirected to appropriate screen

3. **On Login:**
   - [x] Credentials validated
   - [x] Supabase signin call succeeds
   - [x] Session created
   - [x] Profile loaded from database
   - [x] Redirected to appropriate screen

---

## 🎯 Next Steps

1. **Test the connection button** on login screen
2. **Try to register** a new account
3. **Check console output** for detailed logs
4. **If you see database errors** → Run SQL scripts (SUPABASE_SETUP_GUIDE.md)
5. **If connection fails** → Check internet/Supabase status
6. **Share console logs** if you need help debugging

---

## 🔧 Debugging Tips

### Enable More Logging:

Add this to see even more details:

```typescript
// In src/services/supabase.ts
supabase.auth.onAuthStateChange((event, session) => {
  console.log('🔄 Auth State Change:', event);
  console.log('  Session:', session ? 'Active' : 'None');
});
```

### Check Supabase Dashboard:

1. **Authentication → Users**: See if user was created
2. **Table Editor → profiles**: Check if profile exists
3. **Logs → Postgres Logs**: See database errors
4. **API → Settings**: Verify your anon key

---

## 📞 Getting Help

If you're still stuck, share:

1. Console output from app startup
2. Console output when you click "Test Connection"
3. Console output when you try to register/login
4. Any error messages from the debug panel

This will help identify the exact issue! 🎯
