# Univers 3D

Mini application web pour explorer en 3D, du plus proche au plus lointain :

1. **Système solaire** : Soleil, 8 planètes, la Lune, Pluton, ceintures d'astéroïdes et de Kuiper, positions calculées pour la date du jour.
2. **Étoiles voisines** : Alpha du Centaure, Proxima, Sirius, TRAPPIST-1… placées selon leur vraie direction et distance.
3. **Voie lactée** : bras spiraux, centre galactique, position du Soleil, nébuleuses et amas remarquables.
4. **Groupe local** : Andromède, Triangle, Nuages de Magellan et galaxies naines.
5. **Univers** : amas, Laniakea, grands murs et vides, galaxies primordiales, fond diffus cosmologique, et au-delà.

Chaque objet a une fiche d'informations en français (chiffres clés, description, anecdote, taille comparée à la Terre, poids et âge sur place).

Fonctionnalités : ciel de ce soir (le vrai ciel au-dessus de toi, avec gyroscope, boussole et position), échelle réelle du Système solaire, voyage à la vitesse de la lumière, événements à venir (éclipses, étoiles filantes, oppositions, phases de la Lune), missions spatiales, exoplanètes, trous noirs et nébuleuses, recherche, visite guidée de la Terre au bord de l'Univers, comparateur de tailles (planètes et étoiles), chronologie de l'Univers, quiz, réglages (orbites, étiquettes, qualité), vitesse du temps réglable. Le Système solaire inclut les lunes principales, la comète de Halley, les sondes Voyager 1 et 2, New Horizons et l'héliosphère. Toutes les textures sont générées par le code (aucune image externe).

## Utilisation hors-ligne sur iPhone

1. Ouvrir le site dans **Safari**.
2. Toucher le bouton **Partager**, puis **Sur l'écran d'accueil**.
3. Ouvrir l'app une fois avec du réseau : elle est ensuite disponible hors-ligne.

## Technique

- HTML/CSS/JavaScript sans étape de compilation, [Three.js](https://threejs.org) (licence MIT) copié dans `vendor/`.
- PWA : `manifest.webmanifest` + `sw.js` (mise en cache de tous les fichiers).
- Pour tester en local : `npx serve .` puis ouvrir l'adresse indiquée.
- Après une modification, incrémenter `VERSION` dans `sw.js`.
