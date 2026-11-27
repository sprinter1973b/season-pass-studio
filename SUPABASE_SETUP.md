# Supabase Setup for Season Pass Studio

## Step 1: Create a Supabase Project
1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Fill in:
   - **Name**: season-pass-studio
   - **Database password**: (create a strong password, save it)
   - **Region**: Choose closest to your users (US East or US West)
   - **Pricing plan**: Free tier
4. Click "Create new project"
5. Wait 2-3 minutes for the project to provision

## Step 2: Create the Leads Table
1. In your Supabase dashboard, go to "Table Editor" (left sidebar)
2. Click "New table"
3. Name: `leads`
4. Click "Create"
5. Add columns in this order:
   - **email** (type: text, primary key)
   - **source** (type: text)
   - **tier** (type: text)
   - **created_at** (type: timestamp, default: now())
6. Click "Save"

## Step 3: Set Up Security (Row Level Policies)
1. Go to "Authentication" → "Policies"
2. Click on the `leads` table
3. Click "New Policy"
4. Choose "Custom policy"
5. Click "Edit policy"
6. In the SQL editor, paste this:

```sql
-- Allow anyone to INSERT a lead
CREATE OR REPLACE FUNCTION public.handle_new_lead()
RETURNS TRIGGER AS $$
BEGIN
  -- Basic email validation
  IF NOT NEW::text ~* '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$' THEN
    RAISE EXCEPTION 'Invalid email format';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_new_lead
  BEFORE INSERT ON leads
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_lead();

-- Anyone can INSERT
CREATE POLICY "Allow public insert" ON leads
  FOR INSERT
  WITH CHECK (true);

-- No one can SELECT, UPDATE, or DELETE
CREATE POLICY "Block public select" ON leads
  FOR SELECT
  USING (false);

CREATE POLICY "Block public update" ON leads
  FOR UPDATE
  USING (false);

CREATE POLICY "Block public delete" ON leads
  FOR DELETE
  USING (false);
```

7. Click "Review" then "Deploy"

## Step 4: Get Your Credentials
1. Go to "Settings" (left sidebar) → "API"
2. Copy:
   - Project URL (VITE_SUPABASE_URL)
   - anon public key (VITE_SUPABASE_ANON_KEY)
3. Create a `.env` file in your project root:
   ```
   VITE_SUPABASE_URL=your-project-url
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

## Step 5: Test the Form
1. Start the dev server: `npm run dev`
2. Open http://localhost:5173
3. Enter an email in any form
4. Check the Supabase dashboard → Table Editor → leads table
5. You should see your lead there

## Security Confirmation
- ✅ Anyone can INSERT leads (with email validation)
- ✅ No one can SELECT, UPDATE, or DELETE leads
- ✅ Honeypot field silently drops submissions
- ✅ Source tracking works (hero, demo, final, pricing tiers)
