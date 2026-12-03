CREATE TABLE IF NOT EXISTS kerkesa_produkti (
  id TEXT PRIMARY KEY,
  produkt_id TEXT NOT NULL REFERENCES produkte(id) ON DELETE CASCADE,
  github_id TEXT NOT NULL REFERENCES profilet(github_id) ON DELETE CASCADE,
  statusi TEXT NOT NULL DEFAULT 'ne_pritje'
    CHECK (statusi IN ('ne_pritje', 'pranuar', 'refuzuar')),
  krijuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ndryshuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (produkt_id, github_id)
);

CREATE TABLE IF NOT EXISTS njoftime_produkti (
  id TEXT PRIMARY KEY,
  marrues_github_id TEXT NOT NULL REFERENCES profilet(github_id) ON DELETE CASCADE,
  kerkesa_id TEXT NOT NULL REFERENCES kerkesa_produkti(id) ON DELETE CASCADE,
  produkt_id TEXT NOT NULL REFERENCES produkte(id) ON DELETE CASCADE,
  lloji TEXT NOT NULL CHECK (lloji IN ('pranuar', 'refuzuar')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  read_at TIMESTAMPTZ,
  UNIQUE (kerkesa_id, lloji)
);
