CREATE TABLE IF NOT EXISTS profilet (
  github_id TEXT PRIMARY KEY,
  emri TEXT NOT NULL,
  roli TEXT NOT NULL DEFAULT 'perdorues'
    CHECK (roli IN ('perdorues', 'menaxher'))
);

ALTER TABLE produkte
  ADD COLUMN IF NOT EXISTS menaxher_id TEXT REFERENCES profilet(github_id);

-- Per t'i dhene nje perdoruesi leje menaxheri, shto profilin e tij
-- duke perdorur ID-ne numerike te GitHub dhe caktoji produktet ne Neon.
--
-- Pasi perdoruesi te kete hyre nje here dhe profili te jete krijuar:
-- UPDATE profilet SET roli = 'menaxher' WHERE github_id = 'ID_GITHUB';
-- UPDATE produkte SET menaxher_id = 'ID_GITHUB' WHERE menaxher_id IS NULL;
