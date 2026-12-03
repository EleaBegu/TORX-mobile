INSERT INTO produkte (id, emri, kategoria, pershkrimi, cmimi, sasiaStoqit)
VALUES
  ('7', 'Dorezë Ballkoni e Bardhë', 'Aksesorë për Dritare', 'Dorezë e bardhë për hapje dhe mbyllje të derës së ballkonit.', 4.50, 20),
  ('8', 'Shkumë Soudal', 'Materiale Montimi', 'Shkumë montimi Soudal për mbushje dhe izolim gjatë punimeve.', 6.50, 12),
  ('9', 'Rrip për Bartje të Dritareve', 'Pajisje për Montim', 'Rrip ndihmës për bartjen dhe pozicionimin e dritareve gjatë montimit.', 18.00, 5),
  ('10', 'Brushë TORX për lyerje – 50 mm', 'Vegla Dore', 'Brushë me fije cilësore për lyerjen e sipërfaqeve dhe punime të ndryshme, me dorezë ergonomike prej druri.', 4.50, 18),
  ('11', 'Skallper TORX – 75 mm', 'Vegla Dore', 'Skallper profesional me teh çeliku për heqjen e bojës, silikonit dhe materialeve të mbetura nga sipërfaqet. Dorezë ergonomike për kapje të sigurt.', 7.00, 4),
  ('12', 'Doreza Pune TORX', 'Vegla Dore', 'Doreza pune me kapje të mirë dhe mbrojtje për duar.', 5.50, 11)
ON CONFLICT (id) DO NOTHING;

UPDATE produkte
SET pershkrimi = 'Doreza pune me kapje të mirë dhe mbrojtje për duar.'
WHERE id = '12';

UPDATE produkte
SET emri = 'Brushë TORX për lyerje – 50 mm',
    pershkrimi = 'Brushë me fije cilësore për lyerjen e sipërfaqeve dhe punime të ndryshme, me dorezë ergonomike prej druri.'
WHERE id = '10';
