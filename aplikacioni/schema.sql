CREATE TABLE IF NOT EXISTS produkte (
  id TEXT PRIMARY KEY,
  emri TEXT NOT NULL,
  kategoria TEXT NOT NULL,
  pershkrimi TEXT NOT NULL,
  cmimi NUMERIC NOT NULL CHECK (cmimi >= 0),
  sasiaStoqit INTEGER NOT NULL CHECK (sasiaStoqit >= 0),
  foto_url TEXT
);

INSERT INTO produkte (id, emri, kategoria, pershkrimi, cmimi, sasiaStoqit)
VALUES
  ('1', 'Këndore Torx T25', 'Vegla Dore', 'Çelës këndor Torx T25 profesional nga çeliku S2 për punë me precizion të lartë.', 5.90, 28),
  ('2', 'Set Shraufa Torx M6x20', 'Lidhëse & Shraufa', 'Set me 20 copa shraufa Torx M6 x 20 mm prej çeliku të galvanizuar.', 10.50, 34),
  ('3', 'Bit Torx T30 Magnetic', 'Pajisje Elektrike', 'Bit magnetik Torx T30 prej çeliku S2 për kaçavida elektrike dhe me bateri.', 3.20, 22),
  ('4', 'Set Bitash Torx 32 Pjesë', 'Vegla Dore', 'Set profesional me 32 bit Torx dhe ndërrime të ndryshme për punime të përditshme.', 14.90, 16),
  ('5', 'Vida Torx M5x16 — 100 Pjesë', 'Lidhëse & Shraufa', 'Pako me 100 vida Torx M5x16 prej çeliku të galvanizuar.', 7.90, 40),
  ('6', 'Çelës Torx në L T20', 'Vegla Dore', 'Çelës anglez Torx T20 me kënd të saktë dhe dorëzim ergonomic.', 5.80, 26),
  ('7', 'Dorezë Ballkoni e Bardhë', 'Aksesorë për Dritare', 'Dorezë e bardhë për hapje dhe mbyllje të derës së ballkonit.', 4.50, 20),
  ('8', 'Shkumë Soudal', 'Materiale Montimi', 'Shkumë montimi Soudal për mbushje dhe izolim gjatë punimeve.', 6.50, 12),
  ('9', 'Rrip për Bartje të Dritareve', 'Pajisje për Montim', 'Rrip ndihmës për bartjen dhe pozicionimin e dritareve gjatë montimit.', 18.00, 5)
ON CONFLICT (id) DO NOTHING;

SELECT * FROM produkte ORDER BY id;
