# ABLONI-To

Première version locale de gestion commerciale pour une commerçante au Togo. Sans compte ni serveur de données : les opérations sont conservées dans IndexedDB sur l’appareil utilisé.

## Lancer

Servir ce dossier avec un serveur statique, par exemple `python3 -m http.server 8000`, puis ouvrir `http://localhost:8000`. Une installation sur Android nécessite une origine HTTPS (ou localhost), une première visite en ligne et un navigateur compatible. Après le chargement et l’installation du service worker, les ressources mises en cache peuvent être utilisées hors ligne. La compatibilité d’installation Android et le fonctionnement hors ligne doivent encore être vérifiés sur un appareil réel. Le fichier SVG unique peut ne pas satisfaire les exigences d’installation de tous les navigateurs Android.

## Développement

Lancer les tests (Node.js, sans dépendance) : `npm test`. Ils couvrent les calculs de totaux, la validation des enregistrements et la robustesse face aux données corrompues.

Le service worker met en cache les fichiers de l’application sous le nom `abloni-v2` (voir `sw.js`). Après chaque modification de `index.html`, `src/app.js`, `src/data.js`, `src/style.css` ou des icônes, incrémenter ce nom de cache pour que les appareils déjà installés récupèrent la nouvelle version.

## Inclus

Ventes à plusieurs lignes, ravitaillements avec lots et frais associés, dépenses indépendantes, modification et suppression, tableau de bord, bilans par période, export JSON/CSV et restauration JSON. Toutes les dates de référence utilisent le fuseau Africa/Lome. L’application ne calcule pas de bénéfice réel ni de stock.

## Limites importantes

- Première version, non validée pour une utilisation comptable réelle. Tester les calculs et sauvegardes avant utilisation.
- Aucun verrouillage PIN ni chiffrement. Protéger l’appareil par son propre verrouillage.
- IndexedDB peut être effacée par le navigateur ou perdue avec l’appareil ; exporter régulièrement une sauvegarde JSON vers un autre support.
- Pas de sauvegarde automatique hors appareil. La restauration remplace l’intégralité des données locales.
- Impression/PDF dépend de la fonction d’impression du navigateur. Le PDF, la PWA sur Android et la restauration doivent être testés sur l’appareil cible.
- Catégories fixes, aucune annulation distincte de la suppression, pas de synchronisation multi-appareil, pas de coût des ventes ni de gestion des stocks.
- Les sauvegardes importées sont contrôlées (structure, types et montants de chaque opération) ; ne restaurer que des sauvegardes issues de l’application et conservées en lieu sûr.
