# GasHub Migration Plan

## Current Stack
- **Frontend**: Vite + React (Blink managed)
- **Auth**: Blink SDK (managed mode)
- **Database**: Blink DB (SQLite via Turso)
- **Payments**: MetaMask client-side
- **Hosting**: Blink Preview

## Target Stack (Supabase + Vercel)
- **Frontend**: Vite + React → Deployed on Vercel
- **Auth**: Supabase Auth (replaces Blink Auth)
- **Database**: Supabase PostgreSQL (replaces Blink DB)
- **Storage**: Supabase Storage (for assets/avatars)
- **Edge Functions**: Supabase Edge Functions (for webhooks, payment verification)
- **Payments**: MetaMask client-side + Supabase Edge Function verification
- **Hosting**: Vercel

## Supabase Environment Variables
```
VITE_SUPABASE_URL=https://<project-id>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
SUPABASE_DATABASE_URL=postgresql://postgres:<password>@db.<project-id>.supabase.co:5432/postgres
```

## Vercel Environment Variables
```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_RECIPIENT_WALLET=0xF3F868d96D2A24343F19e921685984D5544e58B6
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

## Database Schema (PostgreSQL)
Tables to recreate in Supabase:

```sql
-- Users (managed by Supabase Auth)
-- user_profiles
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL UNIQUE,
  credits INTEGER DEFAULT 100,
  plan TEXT DEFAULT 'free',
  usage_total INTEGER DEFAULT 0,
  usage_monthly INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- api_keys
CREATE TABLE api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  calls_made INTEGER DEFAULT 0,
  credits_consumed INTEGER DEFAULT 0,
  credit_limit INTEGER DEFAULT 1000,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- transactions
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  amount_usd REAL NOT NULL,
  credits INTEGER NOT NULL,
  token TEXT NOT NULL,
  plan TEXT NOT NULL,
  tx_hash TEXT,
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

## RLS Policies
```sql
-- user_profiles: users can read their own, admin can read all
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own profile" ON user_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON user_profiles FOR UPDATE USING (auth.uid() = user_id);

-- api_keys: users can CRUD their own
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own keys" ON api_keys FOR ALL USING (auth.uid() = user_id);

-- transactions: users can read their own
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own transactions" ON transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own transactions" ON transactions FOR INSERT WITH CHECK (auth.uid() = user_id);
```

## Edge Function: Payment Verification
File: `supabase/functions/verify-payment/index.ts`
- Listens for webhooks or is called by frontend after MetaMask tx
- Verifies tx on-chain via Ethers.js + Alchemy/Infura provider
- Updates user credits and transaction record if valid

## Migration Steps
1. Create Supabase project
2. Run schema SQL in Supabase SQL Editor
3. Deploy edge functions via Supabase CLI
4. Replace `blink.db.*` calls with Supabase client
5. Replace `blink.auth.*` with Supabase Auth
6. Set up Vercel project and connect GitHub repo
7. Configure environment variables in Vercel
8. Deploy to Vercel
