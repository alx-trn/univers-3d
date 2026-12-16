// Contenus supplémentaires : lunes, comète, sondes, chronologie, quiz, visite guidée.

// Gravité de surface (m/s²) et couleur d'accent pour les fiches
export const PLANET_EXTRA = {
  mercury: { gravity: 3.7, color: '#a8a29a', light: '3 min 13 s', kind: 'Planète tellurique' },
  venus: { gravity: 8.87, color: '#e3c088', light: '6 min 0 s', kind: 'Planète tellurique' },
  earth: { gravity: 9.81, color: '#4f8fe0', light: '8 min 19 s', kind: 'Planète tellurique' },
  mars: { gravity: 3.72, color: '#d0673a', light: '12 min 40 s', kind: 'Planète tellurique' },
  jupiter: { gravity: 24.79, color: '#d9b48a', light: '43 min 16 s', kind: 'Géante gazeuse' },
  saturn: { gravity: 10.44, color: '#e6cf98', light: '1 h 19 min', kind: 'Géante gazeuse' },
  uranus: { gravity: 8.69, color: '#9fdbe3', light: '2 h 40 min', kind: 'Géante de glaces' },
  neptune: { gravity: 11.15, color: '#4a74dc', light: '4 h 10 min', kind: 'Géante de glaces' },
  pluto: { gravity: 0.62, color: '#cdb59a', light: '5 h 28 min', kind: 'Planète naine' },
  moon: { gravity: 1.62, color: '#bdbdbd', kind: 'Satellite naturel' },
  sun: { gravity: 274, color: '#ffc24a', kind: 'Étoile' },
};

// Lunes principales. orbit : distance visuelle en rayons de la planète ; period : jours (négatif = rétrograde)
export const MOONS = [
  { id: 'io', parent: 'jupiter', name: 'Io', subtitle: 'Lune de Jupiter, la plus volcanique', radiusKm: 1822, orbit: 1.7, period: 1.769, palette: [[200, 170, 60], [230, 210, 110], [170, 90, 40]], gravity: 1.8,
    facts: [['Diamètre', '3 643 km'], ['Distance à Jupiter', '421 700 km'], ['Révolution', '1,8 jour'], ['Volcans actifs', 'plus de 400']],
    description: 'Io est le corps le plus volcanique du Système solaire. Les marées de Jupiter la malaxent sans cesse et la chauffent de l\'intérieur ; ses volcans projettent du soufre à des centaines de kilomètres de haut.',
    fact: 'Sa surface est entièrement renouvelée par les laves en moins d\'un million d\'années.' },
  { id: 'europa', parent: 'jupiter', name: 'Europe', subtitle: 'Lune de Jupiter à océan caché', radiusKm: 1561, orbit: 2.2, period: 3.551, palette: [[180, 160, 140], [230, 220, 205], [150, 110, 90]], gravity: 1.31,
    facts: [['Diamètre', '3 122 km'], ['Révolution', '3,6 jours'], ['Océan', '≈ 100 km de profondeur sous la glace'], ['Mission', 'Europa Clipper (arrivée 2030)']],
    description: 'Sous une croûte de glace striée se cache un océan d\'eau salée en contact avec un fond rocheux : l\'un des endroits les plus prometteurs pour chercher de la vie hors de la Terre.',
    fact: 'Son océan contiendrait deux fois plus d\'eau que tous les océans terrestres.' },
  { id: 'ganymede', parent: 'jupiter', name: 'Ganymède', subtitle: 'La plus grande lune du Système solaire', radiusKm: 2634, orbit: 2.8, period: 7.155, palette: [[110, 100, 90], [170, 160, 150], [200, 195, 185]], gravity: 1.43,
    facts: [['Diamètre', '5 268 km (plus grande que Mercure)'], ['Révolution', '7,2 jours'], ['Particularité', 'seule lune avec son propre champ magnétique'], ['Mission', 'JUICE (arrivée 2031)']],
    description: 'Plus grande que la planète Mercure, Ganymède possède un noyau de fer, un champ magnétique et sans doute un océan souterrain pris entre deux couches de glace.',
    fact: 'Elle a même ses propres aurores polaires.' },
  { id: 'callisto', parent: 'jupiter', name: 'Callisto', subtitle: 'Lune de Jupiter criblée de cratères', radiusKm: 2410, orbit: 3.5, period: 16.69, palette: [[60, 55, 50], [110, 100, 90], [170, 165, 155]], gravity: 1.24,
    facts: [['Diamètre', '4 821 km'], ['Révolution', '16,7 jours'], ['Âge de la surface', '≈ 4 milliards d\'années']],
    description: 'La surface la plus cratérisée du Système solaire : rien ne l\'a remodelée depuis des milliards d\'années.',
    fact: 'Hors des radiations de Jupiter, elle est souvent citée comme future base pour explorer le système jovien.' },
  { id: 'titan', parent: 'saturn', name: 'Titan', subtitle: 'Lune de Saturne à l\'atmosphère épaisse', radiusKm: 2575, orbit: 2.7, period: 15.95, type: 'venus', palette: [[170, 120, 50], [210, 160, 80], [230, 190, 110]], gravity: 1.35,
    facts: [['Diamètre', '5 150 km'], ['Pression au sol', '1,5 × la Terre'], ['Température', '≈ −179 °C'], ['Mission', 'Dragonfly (drone, arrivée 2034)']],
    description: 'Titan a une atmosphère d\'azote plus épaisse que la nôtre, des nuages, de la pluie, des rivières et des lacs… mais de méthane liquide. La sonde Huygens s\'y est posée en 2005.',
    fact: 'Avec sa faible gravité et son air dense, un humain pourrait y voler en battant des ailes attachées aux bras.' },
  { id: 'enceladus', parent: 'saturn', name: 'Encelade', subtitle: 'Petite lune de Saturne aux geysers', radiusKm: 252, orbit: 1.6, period: 1.37, palette: [[210, 220, 230], [240, 245, 250], [190, 210, 225]], gravity: 0.11,
    facts: [['Diamètre', '504 km'], ['Révolution', '1,4 jour'], ['Albédo', 'l\'objet le plus réfléchissant du Système solaire']],
    description: 'Des geysers jaillissent de son pôle sud et alimentent un anneau de Saturne. La sonde Cassini y a détecté de l\'eau salée, des molécules organiques et du phosphore.',
    fact: 'C\'est l\'un des meilleurs candidats pour abriter une vie microbienne.' },
  { id: 'triton', parent: 'neptune', name: 'Triton', subtitle: 'Lune de Neptune qui tourne à l\'envers', radiusKm: 1353, orbit: 2.2, period: -5.877, palette: [[170, 150, 140], [220, 205, 195], [190, 170, 170]], gravity: 0.78,
    facts: [['Diamètre', '2 707 km'], ['Révolution', '5,9 jours, rétrograde'], ['Température', '≈ −235 °C']],
    description: 'Triton orbite dans le sens inverse de la rotation de Neptune : c\'est sans doute un objet de la ceinture de Kuiper capturé. Voyager 2 y a observé des geysers d\'azote en 1989.',
    fact: 'Dans quelques milliards d\'années, Neptune la déchirera et elle formera peut-être un anneau.' },
  { id: 'charon', parent: 'pluto', name: 'Charon', subtitle: 'Compagne de Pluton', radiusKm: 606, orbit: 2.4, period: 6.387, palette: [[90, 85, 85], [150, 145, 140], [110, 70, 60]], gravity: 0.29,
    facts: [['Diamètre', '1 212 km (la moitié de Pluton)'], ['Révolution', '6,4 jours'], ['Particularité', 'pôle nord rougeâtre « Mordor Macula »']],
    description: 'Pluton et Charon se montrent toujours la même face l\'un à l\'autre. Ils forment presque une planète double.',
    fact: 'Vu de Pluton, Charon reste immobile dans le ciel, toujours au même endroit.' },
  { id: 'phobos', parent: 'mars', name: 'Phobos', subtitle: 'Lune de Mars en forme de patate', radiusKm: 11, orbit: 1.8, period: 0.319, palette: [[70, 60, 55], [110, 100, 90], [140, 130, 120]], gravity: 0.0057,
    facts: [['Taille', '27 × 22 × 18 km'], ['Révolution', '7 h 39 min'], ['Distance à Mars', '6 000 km de la surface']],
    description: 'Phobos tourne autour de Mars plus vite que Mars ne tourne sur elle-même : vue du sol, elle se lève à l\'ouest deux fois par jour.',
    fact: 'Elle se rapproche de Mars et sera détruite d\'ici 50 millions d\'années.' },
];

export const COMET = {
  id: 'halley', name: 'Comète de Halley', subtitle: 'La plus célèbre des comètes',
  a: 17.83, e: 0.967, incl: 162.3, period: 75.3, perihelion: Date.UTC(1986, 1, 9), argPeri: 111.3, node: 58.4,
  facts: [
    ['Noyau', '15 × 8 km de glace et de poussière'],
    ['Période', '≈ 76 ans'],
    ['Dernier passage', 'février 1986'],
    ['Prochain passage', 'juillet 2061'],
    ['Distance au Soleil', 'de 0,59 à 35 UA'],
  ],
  description: 'Edmond Halley comprit en 1705 que les comètes de 1531, 1607 et 1682 étaient le même objet et prédit son retour en 1758. Près du Soleil, la glace se sublime et forme une chevelure et une queue de millions de km, toujours dirigée à l\'opposé du Soleil.',
  fact: 'Les étoiles filantes des Orionides, chaque octobre, sont des poussières laissées par la comète de Halley.',
};

// ecliptique : lon, lat (°), au : distance au Soleil fin 2026 (≈)
export const PROBES = [
  { id: 'voyager1', name: 'Voyager 1', subtitle: 'L\'objet humain le plus lointain', lon: 255, lat: 35, au: 170,
    facts: [['Lancement', '5 septembre 1977'], ['Distance', '≈ 170 UA (25 milliards km)'], ['Vitesse', '17 km/s'], ['Signal radio', 'met ≈ 23 h 30 pour nous parvenir'], ['Espace interstellaire', 'depuis août 2012']],
    description: 'Après avoir survolé Jupiter et Saturne, Voyager 1 a quitté l\'héliosphère en 2012. Elle emporte le « Disque d\'or », un message pour d\'éventuels extraterrestres, avec des sons et images de la Terre.',
    fact: 'Fin 2026, Voyager 1 se trouve à environ un jour-lumière de la Terre : une première.' },
  { id: 'voyager2', name: 'Voyager 2', subtitle: 'Seule sonde à avoir visité Uranus et Neptune', lon: 290, lat: -33, au: 142,
    facts: [['Lancement', '20 août 1977'], ['Distance', '≈ 142 UA'], ['Survols', 'Jupiter, Saturne, Uranus, Neptune'], ['Espace interstellaire', 'depuis novembre 2018']],
    description: 'Grâce à un alignement rare des planètes, Voyager 2 a pu visiter les quatre géantes. Nos seules images rapprochées d\'Uranus et de Neptune viennent d\'elle.',
    fact: 'Ses instruments sont éteints un à un pour économiser son énergie nucléaire déclinante.' },
  { id: 'newhorizons', name: 'New Horizons', subtitle: 'Sonde de Pluton et d\'Arrokoth', lon: 287, lat: 2, au: 63,
    facts: [['Lancement', '19 janvier 2006'], ['Survol de Pluton', '14 juillet 2015'], ['Survol d\'Arrokoth', '1er janvier 2019'], ['Distance', '≈ 63 UA']],
    description: 'New Horizons nous a révélé le visage de Pluton puis a survolé Arrokoth, l\'objet le plus lointain jamais visité.',
    fact: 'Elle emporte une partie des cendres de Clyde Tombaugh, le découvreur de Pluton.' },
];

export const HELIOSPHERE = {
  id: 'heliosphere', name: 'Héliosphère', subtitle: 'La bulle du vent solaire',
  facts: [['Limite (héliopause)', '≈ 120 UA'], ['Franchie par', 'Voyager 1 (2012) et Voyager 2 (2018)']],
  description: 'Le Soleil souffle en permanence un vent de particules qui creuse une bulle dans le gaz interstellaire. Sa frontière, l\'héliopause, marque le début de l\'espace interstellaire.',
  fact: 'La bulle protège en partie le Système solaire des rayons cosmiques galactiques.',
};

// Chronologie de l'Univers
export const TIMELINE = [
  { t: '0', label: 'Big Bang', text: 'L\'Univers commence, extrêmement chaud et dense. L\'espace lui-même se met en expansion.', level: 'universe' },
  { t: '10⁻³² s', label: 'Inflation', text: 'Une expansion fulgurante multiplie la taille de l\'Univers par au moins 10²⁶ en une fraction de seconde.' },
  { t: '3 min', label: 'Premiers noyaux', text: 'Protons et neutrons s\'assemblent en noyaux d\'hydrogène, d\'hélium et un peu de lithium.' },
  { t: '380 000 ans', label: 'Lumière libérée', text: 'Les atomes se forment, l\'Univers devient transparent : c\'est le fond diffus cosmologique.', target: ['universe', 'cmb'] },
  { t: '≈ 100 Ma', label: 'Premières étoiles', text: 'Après les « âges sombres », les premières étoiles géantes s\'allument.' },
  { t: '≈ 300 Ma', label: 'Premières galaxies', text: 'Les plus anciennes galaxies observées par le télescope James Webb.', target: ['universe', 'gnz11'] },
  { t: '≈ 800 Ma', label: 'Voie lactée', text: 'Les premières étoiles de notre galaxie se forment.', target: ['galaxy', 'mw'] },
  { t: '≈ 9 Ga', label: 'Accélération', text: 'L\'énergie noire prend le dessus : l\'expansion de l\'Univers commence à accélérer.' },
  { t: '9,2 Ga', label: 'Naissance du Soleil', text: 'Il y a 4,6 milliards d\'années, un nuage de gaz s\'effondre et donne naissance au Soleil et à ses planètes.', target: ['solar', 'sun'] },
  { t: '9,3 Ga', label: 'La Lune', text: 'Une collision géante entre la jeune Terre et un corps de la taille de Mars forme la Lune.', target: ['solar', 'moon'] },
  { t: '10 Ga', label: 'Premières traces de vie', text: 'Il y a environ 3,8 milliards d\'années, des micro-organismes apparaissent dans les océans terrestres.', target: ['solar', 'earth'] },
  { t: '13,57 Ga', label: 'Dinosaures', text: 'Il y a 230 millions d\'années : le Soleil était de l\'autre côté de la galaxie.', target: ['galaxy', 'sunpos'] },
  { t: '13,8 Ga', label: 'Aujourd\'hui', text: 'Homo sapiens observe l\'Univers et commence à l\'explorer avec ses sondes.', target: ['solar', 'voyager1'] },
  { t: '+ 4,5 Ga', label: 'Lactomède', text: 'La Voie lactée et Andromède fusionnent en une galaxie elliptique géante.', target: ['local', 'm31'] },
  { t: '+ 5 Ga', label: 'Géante rouge', text: 'Le Soleil gonfle, avale Mercure et Vénus, puis finit en naine blanche.', target: ['solar', 'sun'] },
];

export const QUIZ = [
  { q: 'Quelle est la planète la plus chaude du Système solaire ?', a: ['Mercure', 'Vénus', 'Mars', 'Jupiter'], ok: 1, why: 'Vénus, à cause de son effet de serre extrême (≈ 465 °C), devant Mercure pourtant plus proche du Soleil.' },
  { q: 'Combien de temps met la lumière du Soleil pour atteindre la Terre ?', a: ['8 secondes', '8 minutes', '8 heures', '8 jours'], ok: 1, why: 'Environ 8 min 20 s pour parcourir 150 millions de km.' },
  { q: 'Quelle est l\'étoile la plus proche du Soleil ?', a: ['Sirius', 'Véga', 'Proxima du Centaure', 'L\'étoile Polaire'], ok: 2, why: 'Proxima du Centaure, à 4,24 années-lumière.' },
  { q: 'Quelle planète tourne couchée sur le côté ?', a: ['Uranus', 'Neptune', 'Saturne', 'Mars'], ok: 0, why: 'L\'axe d\'Uranus est incliné à 98°, sans doute après une collision géante.' },
  { q: 'Qu\'y a-t-il au centre de la Voie lactée ?', a: ['Une étoile géante', 'Un trou noir supermassif', 'Rien du tout', 'Une nébuleuse'], ok: 1, why: 'Sagittarius A*, un trou noir de 4,3 millions de masses solaires.' },
  { q: 'Quelle est la plus grande lune du Système solaire ?', a: ['La Lune', 'Titan', 'Ganymède', 'Europe'], ok: 2, why: 'Ganymède (5 268 km), plus grande que Mercure.' },
  { q: 'Quel âge a l\'Univers ?', a: ['4,6 milliards d\'années', '13,8 milliards d\'années', '100 milliards d\'années', 'Il est infini'], ok: 1, why: '13,8 milliards d\'années selon les mesures du fond diffus cosmologique.' },
  { q: 'Avec quelle galaxie la Voie lactée va-t-elle entrer en collision ?', a: ['Le Grand Nuage de Magellan', 'Andromède', 'La galaxie du Triangle', 'M87'], ok: 1, why: 'Andromède, dans environ 4,5 milliards d\'années.' },
  { q: 'Sur quelle lune pleut-il du méthane ?', a: ['Europe', 'Io', 'Titan', 'Phobos'], ok: 2, why: 'Titan a un cycle du méthane comparable au cycle de l\'eau sur Terre.' },
  { q: 'Quel est l\'objet humain le plus lointain ?', a: ['Le télescope James Webb', 'Voyager 1', 'New Horizons', 'La Station spatiale'], ok: 1, why: 'Voyager 1, à environ 170 UA, dans l\'espace interstellaire depuis 2012.' },
  { q: 'Que mesure une année-lumière ?', a: ['Une durée', 'Une distance', 'Une luminosité', 'Une vitesse'], ok: 1, why: 'Une distance : ≈ 9 460 milliards de km, parcourue par la lumière en un an.' },
  { q: 'Combien pèserait une personne de 60 kg sur Mars ?', a: ['≈ 23 kg', '≈ 60 kg', '≈ 100 kg', '≈ 6 kg'], ok: 0, why: 'La gravité martienne vaut 38 % de la nôtre : 60 kg « pèsent » comme 23 kg.' },
  { q: 'Pourquoi Pluton n\'est-elle plus une planète ?', a: ['Elle a disparu', 'Elle est trop loin', 'Elle n\'a pas fait le ménage sur son orbite', 'Elle n\'a pas de lune'], ok: 2, why: 'Depuis 2006, une planète doit avoir « nettoyé » son orbite ; Pluton partage la sienne avec la ceinture de Kuiper.' },
  { q: 'Quelle est la plus vieille lumière observable ?', a: ['La lumière d\'Andromède', 'Le fond diffus cosmologique', 'La lumière du Soleil', 'Les quasars'], ok: 1, why: 'Le fond diffus cosmologique, émis 380 000 ans après le Big Bang.' },
  { q: 'Quelle planète a la Grande Tache rouge ?', a: ['Mars', 'Saturne', 'Jupiter', 'Neptune'], ok: 2, why: 'Jupiter : une tempête plus large que la Terre, active depuis au moins 350 ans.' },
  { q: 'Comment s\'appelle notre superamas de galaxies ?', a: ['Laniakea', 'Shapley', 'Coma', 'Persée-Poissons'], ok: 0, why: 'Laniakea, « horizon céleste immense » en hawaïen, défini en 2014.' },
];

// Visite guidée : du plus proche au plus lointain
export const TOUR = [
  { level: 'solar', id: 'earth', text: 'Notre voyage commence ici, sur la Terre : une petite planète rocheuse, la troisième à partir du Soleil.' },
  { level: 'solar', id: 'moon', text: 'À 1,3 seconde-lumière, la Lune : le seul autre monde où des humains ont marché.' },
  { level: 'solar', id: 'sun', text: 'Le Soleil contient 99,86 % de la masse du Système solaire. Sa lumière met 8 minutes à nous atteindre.' },
  { level: 'solar', id: 'mars', text: 'Mars, la planète rouge, prochaine destination humaine. Ses robots y cherchent des traces de vie passée.' },
  { level: 'solar', id: 'jupiter', text: 'Jupiter, la géante : plus de deux fois la masse de toutes les autres planètes réunies.' },
  { level: 'solar', id: 'saturn', text: 'Saturne et ses anneaux de glace, larges de 280 000 km mais épais de quelques dizaines de mètres.' },
  { level: 'solar', id: 'voyager1', text: 'Voyager 1, lancée en 1977, est l\'objet humain le plus lointain. Il lui faudrait encore 73 000 ans pour atteindre l\'étoile la plus proche.' },
  { level: 'stars', id: 'proxima', text: 'Changeons d\'échelle. Proxima du Centaure, l\'étoile la plus proche, est à 4,24 années-lumière, soit 40 000 milliards de km.' },
  { level: 'stars', id: 'sirius', text: 'Sirius, l\'étoile la plus brillante de notre ciel nocturne, est à 8,6 années-lumière.' },
  { level: 'galaxy', id: 'sunpos', text: 'Plus loin encore : tout ce que nous venons de voir tient dans ce petit point de la Voie lactée.' },
  { level: 'galaxy', id: 'sgra', text: 'Au centre, à 26 000 années-lumière, un trou noir de 4 millions de Soleils.' },
  { level: 'local', id: 'm31', text: 'Notre galaxie a une grande voisine, Andromède, à 2,5 millions d\'années-lumière. Elles fusionneront dans 4,5 milliards d\'années.' },
  { level: 'universe', id: 'laniakea', text: 'Des milliers de groupes de galaxies forment Laniakea, notre superamas, large de 520 millions d\'années-lumière.' },
  { level: 'universe', id: 'cmb', text: 'Au bout de notre vue : le fond diffus cosmologique, la lumière du Big Bang, émise il y a 13,8 milliards d\'années.' },
  { level: 'universe', id: 'beyond', text: 'Et au-delà ? L\'Univers continue sûrement, peut-être à l\'infini. Fin du voyage… à vous d\'explorer !' },
];

// Comparateur d'étoiles (rayon en rayons solaires)
export const STAR_SIZES = [
  { name: 'Soleil', r: 1, color: '#ffd36b' },
  { name: 'Sirius A', r: 1.71, color: '#cfe0ff' },
  { name: 'Véga', r: 2.36, color: '#dde8ff' },
  { name: 'Arcturus', r: 25, color: '#ffb36b' },
  { name: 'Aldébaran', r: 45, color: '#ff9a5c' },
  { name: 'Rigel', r: 79, color: '#bcd2ff' },
  { name: 'Antarès', r: 680, color: '#ff6a40' },
  { name: 'Bételgeuse', r: 760, color: '#ff7a48' },
  { name: 'UY Scuti', r: 909, color: '#ff5a3a' },
];
