-- Codifykit website: Cloudflare D1 schema (SQLite)
-- Apply:  npx wrangler d1 execute codifykit --local  --file=./data/schema.sql
--         npx wrangler d1 execute codifykit --remote --file=./data/schema.sql
-- Images and uploaded videos live in R2; these tables store their R2 keys.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS projects (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  slug          TEXT NOT NULL UNIQUE,
  title         TEXT NOT NULL,
  kind          TEXT NOT NULL CHECK (kind IN ('Website','App','System','Branding')),
  tag           TEXT NOT NULL,              -- e.g. "Website · Qatar"
  summary       TEXT NOT NULL,
  tags_json     TEXT NOT NULL DEFAULT '[]', -- ["Website · Qatar","English + Arabic"]
  live_url      TEXT,                       -- shown as "Live site ↗"
  tint          TEXT NOT NULL DEFAULT 'lilac',
  desktop_key   TEXT,                       -- R2 key of the desktop screenshot (1200×750)
  phone_key     TEXT,                       -- R2 key of the framed phone image (transparent webp)
  gallery_json  TEXT NOT NULL DEFAULT '[]', -- R2 keys for the case-study phone row
  case_study_json TEXT,                     -- chips, lead, meta, story, facts (see data/projects.json)
  on_home       INTEGER NOT NULL DEFAULT 1,
  status        TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','live')),
  sort          INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Products we do not reveal yet. Only a name, one line and "Coming soon". Never a link.
CREATE TABLE IF NOT EXISTS coming_soon (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  title  TEXT NOT NULL,
  line   TEXT NOT NULL,
  sort   INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'live' CHECK (status IN ('draft','live'))
);

-- Instagram posts/reels and YouTube Shorts, added by pasting a link in Admin.
CREATE TABLE IF NOT EXISTS social_items (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  source      TEXT NOT NULL CHECK (source IN ('instagram','youtube','upload')),
  type        TEXT NOT NULL CHECK (type IN ('Reel','Poster','Post','Short','Video')),
  url         TEXT,                 -- the public post/reel link (required unless source = upload)
  shortcode   TEXT,                 -- parsed from the link, e.g. DebKVBySP5U
  title       TEXT NOT NULL,
  subtitle    TEXT,
  cover_key   TEXT,                 -- optional cover in R2 (Instagram oEmbed no longer returns thumbnails)
  video_key   TEXT,                 -- only for uploaded MP4s
  posted_on   TEXT,
  on_home     INTEGER NOT NULL DEFAULT 0,  -- the 3 "On Instagram" cards
  on_reels    INTEGER NOT NULL DEFAULT 1,  -- the Reels page
  status      TEXT NOT NULL DEFAULT 'live' CHECK (status IN ('draft','live')),
  sort        INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS posts (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  slug         TEXT NOT NULL UNIQUE,
  title        TEXT NOT NULL,
  summary      TEXT NOT NULL,       -- meta description
  category     TEXT NOT NULL,
  body_md      TEXT NOT NULL DEFAULT '',
  cover_key    TEXT,
  read_minutes INTEGER,
  status       TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','live')),
  published_at TEXT,
  updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS team (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  name      TEXT NOT NULL,
  role      TEXT NOT NULL,
  bio       TEXT NOT NULL,
  photo_key TEXT,                    -- portrait 4:5; until set, show the initial on the pastel shape
  shape     TEXT NOT NULL DEFAULT 'circle' CHECK (shape IN ('rounded-square','arch','circle')),
  tint      TEXT NOT NULL,
  linkedin  TEXT,
  sort      INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Optional: keep a copy of each enquiry before WhatsApp opens.
CREATE TABLE IF NOT EXISTS enquiries (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT,
  contact    TEXT,
  needs_json TEXT NOT NULL DEFAULT '[]',
  timeline   TEXT,
  budget     TEXT,
  note       TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status, sort);
CREATE INDEX IF NOT EXISTS idx_social_status   ON social_items(status, sort);
CREATE INDEX IF NOT EXISTS idx_posts_status    ON posts(status, published_at);

-- Admin sign-in state (authenticator secret, last used code, failed attempts).
-- Kept apart from `settings` so the Admin screens can never read or change it.
CREATE TABLE IF NOT EXISTS admin_auth (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
