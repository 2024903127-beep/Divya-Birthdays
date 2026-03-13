# 🌸 Diya's Birthday Website — 2026

A production-quality, multi-page birthday surprise with Supabase backend,
real-time photo uploads, and an aurora-themed design.

---

## 📁 File Structure

```
diya-birthday/
├── index.html              ← Landing page (surprise box + floating photos)
├── pages/
│   ├── memories.html       ← 12-story photo/video viewer
│   ├── live.html           ← Live uploads via Supabase
│   └── wishes.html         ← Final birthday wishes
├── css/
│   ├── global.css          ← Design system (fonts, nav, buttons, tokens)
│   ├── landing.css         ← Hero, floating cards, surprise box
│   ├── memories.css        ← Story viewer cards
│   ├── live.css            ← Upload grid, QR cells
│   └── wishes.css          ← Aurora wishes page
└── js/
    ├── cursor.js           ← Custom cursor
    ├── particles.js        ← Floating particle background
    ├── confetti.js         ← Confetti explosion system
    ├── landing.js          ← Landing page logic
    ├── memories.js         ← Story viewer controller
    ├── supabase.js         ← Supabase client + upload/fetch/subscribe
    ├── live.js             ← Live upload page controller
    └── wishes.js           ← Wishes page animations
```

---

## 🚀 Step 1 — Deploy to GitHub Pages

1. Create a GitHub account at https://github.com if needed
2. Click **+** → **New repository** → name it `diya-birthday`
3. Set to **Public**, click **Create repository**
4. Upload ALL files (maintaining the folder structure)
5. Go to **Settings → Pages** → Source: **main** branch → folder: **/ (root)**
6. Your URL: `https://YOUR-USERNAME.github.io/diya-birthday/`
7. Generate QR at https://qr.io — paste your URL, download, print!

---

## 🗄️ Step 2 — Set Up Supabase (for Live Uploads)

### Create Project
1. Go to https://supabase.com → New project
2. Name it "diya-birthday", choose a region close to you, create it
3. Wait ~1 min for provisioning

### Create Storage Bucket
1. **Storage** (left sidebar) → **New bucket**
2. Name: `birthday-memories`
3. ✅ Check **Public bucket**
4. Create bucket

### Set Up Storage Policy
In Storage → Policies, add:
```sql
-- Allow anyone to upload
CREATE POLICY "Public uploads"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'birthday-memories');
```

### Create Database Table
Go to **SQL Editor** → **New Query** → paste and run:

```sql
-- Create memories table
CREATE TABLE memories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slot_id TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('photo', 'video')),
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE memories ENABLE ROW LEVEL SECURITY;

-- Allow public read
CREATE POLICY "Public read"
ON memories FOR SELECT USING (true);

-- Allow public insert
CREATE POLICY "Public insert"
ON memories FOR INSERT WITH CHECK (true);

-- Allow public update (for replacing a slot)
CREATE POLICY "Public update"
ON memories FOR UPDATE USING (true);
```

### Get Your API Keys
1. **Settings** (gear icon) → **API**
2. Copy **Project URL** and **anon public** key

### Add Keys to the Website
Open `js/supabase.js` and replace:
```javascript
const SUPABASE_URL = 'YOUR_SUPABASE_PROJECT_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';
```
With your actual values:
```javascript
const SUPABASE_URL = 'https://abcdefgh.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
```

---

## 📸 Step 3 — Add Your Photos & Videos

### Using Google Drive (Recommended)

1. Upload photos/videos to Google Drive
2. Right-click each file → **Share** → **Anyone with the link** → **Done**
3. Copy the share URL. It looks like:
   ```
   https://drive.google.com/file/d/1abc123XYZ/view?usp=sharing
   ```
4. Convert to direct embed URL:
   ```
   https://drive.google.com/uc?export=view&id=1abc123XYZ
   ```

### Replace in memories.html

Find each `<div class="card-media-placeholder">` block and replace with:

**For photos:**
```html
<img src="https://drive.google.com/uc?export=view&id=YOUR_FILE_ID" 
     alt="Memory description"
     loading="lazy">
```

**For videos:**
```html
<video 
  src="https://drive.google.com/uc?export=view&id=YOUR_VIDEO_FILE_ID"
  controls
  preload="metadata">
</video>
```

### Landing page floating photos
In `index.html`, find each `.float-card` and replace:
```html
<!-- Replace this: -->
<img src="https://images.unsplash.com/..." alt="Memory" class="float-img">

<!-- With this: -->
<img src="https://drive.google.com/uc?export=view&id=YOUR_ID" 
     alt="Memory" class="float-img">
```

---

## ✏️ Step 4 — Customize the Content

### Edit story titles & text
In `pages/memories.html`, each story card has:
```html
<div class="card-memory-num">Memory 01 · 2026</div>
<h2 class="card-title">Your title here ✨</h2>
<div class="card-date">the date it happened</div>
<p class="card-story">Your story text here...</p>
```

### Edit birthday wishes
In `pages/wishes.html`, find the `<div class="verse">` blocks and edit the `<p class="verse-text">` content.

### Edit the "From" names
In `pages/wishes.html`, find:
```html
<div class="from-names">
  Your Name<br>
  Friend 2's Name<br>
  Friend 3's Name
</div>
```

### Edit the surprise modal message
In `index.html`, find `<p class="modal-body">` and edit the text.

---

## 📱 How Live Uploads Work

1. A friend opens `live.html` on their phone (QR code in photo frame)
2. They tap any photo/video slot
3. Their phone camera opens (or photo library)
4. They take/select a photo or video
5. File uploads to **Supabase Storage**
6. All devices watching the page see it appear **instantly** via Supabase Realtime
7. The QR animation disappears, replaced by the real photo/video

### QR Code for Each Slot
For a true slot-specific QR that opens the upload on that slot directly,
the URL pattern is:
```
https://YOUR-USERNAME.github.io/diya-birthday/pages/live.html#photo-1
```
You can generate 7 separate QR codes (one per slot) and label them!

---

## 🎨 Changing Colors

Open `css/global.css` and edit the `:root` variables:
```css
:root {
  --c-rose:     #ff5fa0;   /* Main pink */
  --c-peach:    #ff9966;   /* Orange/warm accent */
  --c-gold:     #ffd166;   /* Gold */
  --c-lavender: #b48fef;   /* Purple */
  --c-teal:     #72efdd;   /* Teal accent */
  --c-bg:       #06010f;   /* Page background */
}
```

---

## 🎁 The Gift Setup

1. Deploy to GitHub Pages ✅
2. Configure Supabase ✅
3. Add photos/stories ✅
4. Print QR code from https://qr.io
5. Frame it beautifully
6. Write a tiny note: *"Scan me when you're ready 🌸"*
7. Watch Diya's reaction 💖

---

Made with love for **Diya** — 30th March 2026 🌸
