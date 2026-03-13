/**
 * supabase.js — Supabase Client Setup
 * ====================================
 * Birthday Website for Diya — 2026
 *
 * HOW TO SET UP SUPABASE:
 * ========================
 * 1. Go to https://supabase.com and create a free project
 * 2. Create a Storage bucket called: "birthday-memories"
 *    - Set it to PUBLIC so images/videos load directly
 * 3. Create a table called: "memories"
 *    SQL:
 *      create table memories (
 *        id uuid default gen_random_uuid() primary key,
 *        slot_id text not null unique,
 *        type text not null check (type in ('photo', 'video')),
 *        storage_path text not null,
 *        public_url text not null,
 *        uploaded_at timestamptz default now()
 *      );
 *      alter table memories enable row level security;
 *      create policy "Public read" on memories for select using (true);
 *      create policy "Public insert" on memories for insert with check (true);
 *      create policy "Public update" on memories for update using (true);
 *
 * 4. Get your keys from: Project → Settings → API
 *    Replace the values below with your actual keys
 * 5. In Storage → Policies, allow public uploads:
 *      create policy "Public uploads" on storage.objects
 *        for insert with check (bucket_id = 'birthday-memories');
 */

const SUPABASE_URL = 'YOUR_SUPABASE_PROJECT_URL';   // e.g. https://xyzabc.supabase.co
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';  // long string from API settings
const STORAGE_BUCKET = 'birthday-memories';

// ---- Init Supabase client (loaded via CDN in HTML) ----
let supabaseClient = null;

function initSupabase() {
  if (typeof window.supabase === 'undefined') {
    console.error('Supabase SDK not loaded. Check your script tag.');
    return null;
  }
  if (SUPABASE_URL === 'YOUR_SUPABASE_PROJECT_URL') {
    console.warn('⚠️ Supabase not configured. Open js/supabase.js and add your keys!');
    return null;
  }
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  console.log('✅ Supabase connected');
  return supabaseClient;
}

/**
 * Upload a file to Supabase Storage and save metadata to DB
 * @param {File} file - The file to upload
 * @param {string} slotId - e.g. "photo-1", "video-2"
 * @param {'photo'|'video'} type
 * @returns {Promise<{url: string, error: Error|null}>}
 */
async function uploadMemory(file, slotId, type) {
  if (!supabaseClient) return { url: null, error: new Error('Supabase not configured') };

  const ext = file.name.split('.').pop();
  const path = `${slotId}-${Date.now()}.${ext}`;

  // Upload to storage
  const { data: storageData, error: storageError } = await supabaseClient
    .storage
    .from(STORAGE_BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (storageError) return { url: null, error: storageError };

  // Get public URL
  const { data: urlData } = supabaseClient
    .storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(path);

  const publicUrl = urlData.publicUrl;

  // Save metadata to database
  const { error: dbError } = await supabaseClient
    .from('memories')
    .upsert({
      slot_id: slotId,
      type: type,
      storage_path: path,
      public_url: publicUrl,
    }, { onConflict: 'slot_id' });

  if (dbError) {
    console.warn('DB save error (file uploaded fine):', dbError);
  }

  return { url: publicUrl, error: null };
}

/**
 * Fetch all uploaded memories from the database
 * @returns {Promise<Array>} Array of memory objects
 */
async function fetchAllMemories() {
  if (!supabaseClient) return [];

  const { data, error } = await supabaseClient
    .from('memories')
    .select('*')
    .order('uploaded_at', { ascending: true });

  if (error) {
    console.error('Error fetching memories:', error);
    return [];
  }
  return data || [];
}

/**
 * Subscribe to real-time memory inserts/updates
 * @param {Function} callback - Called with new/updated memory row
 * @returns {RealtimeChannel}
 */
function subscribeToMemories(callback) {
  if (!supabaseClient) return null;

  return supabaseClient
    .channel('memories-live')
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'memories',
    }, payload => {
      callback(payload.new, payload.eventType);
    })
    .subscribe();
}

// Export for use across pages
window.SupabaseDB = {
  init: initSupabase,
  upload: uploadMemory,
  fetchAll: fetchAllMemories,
  subscribe: subscribeToMemories,
  isConfigured: () => SUPABASE_URL !== 'YOUR_SUPABASE_PROJECT_URL',
};
