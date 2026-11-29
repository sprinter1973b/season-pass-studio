# Supabase Setup for Season Pass Studio

The live site does not need a database change for signup confirmations to work. Keep the public insert policy, keep email as the primary key, and do not add a policy that lets visitors read the `leads` table. The form never reads a row back.

Only touch the database if new signups fail with the database message `Invalid email format`. An older version of the trigger below compared the entire row to an email pattern and rejected every signup. Replace that function with the version in Step 3, which checks `email` only.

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
   - **name** (type: text)
   - **phone** (type: text)
   - **message** (type: text)
   - **source** (type: text)
   - **tier** (type: text)
   - **created_at** (type: timestamptz, default: now())
6. Click "Save"

Email is the primary key, so each address can only be stored once. The website treats a second signup with the same email as a success and shows "You're already on the list." Leave that primary key in place.

If signups are already landing in your live table, that table already has these columns. Do not recreate it.

## Step 3: Set Up Security (Row Level Policies)
1. Go to "Authentication" → "Policies"
2. Click on the `leads` table
3. Click "New Policy"
4. Choose "Custom policy"
5. Click "Edit policy"
6. In the SQL editor, paste this:

```sql
-- Allow anyone to INSERT a lead.
-- Check NEW.email only. NEW::text is the whole row and would reject every signup.
CREATE OR REPLACE FUNCTION public.handle_new_lead()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.email IS NULL OR NEW.email !~* '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$' THEN
    RAISE EXCEPTION 'Invalid email format';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_new_lead ON leads;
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
- ✅ The form does not request the inserted row back, so a blocked SELECT does not fail the signup
- ✅ A repeat email is shown as "You're already on the list" instead of an error
- ✅ Honeypot field silently drops submissions
- ✅ Source tracking works (hero, demo, final, pricing tiers)
