CREATE TABLE IF NOT EXISTS preferuarat_produkteve (
  github_id TEXT NOT NULL REFERENCES profilet(github_id) ON DELETE CASCADE,
  produkt_id TEXT NOT NULL REFERENCES produkte(id) ON DELETE CASCADE,
  krijuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (github_id, produkt_id)
);
