# abloni-to

Gestion commerciale hors ligne pour une commerçante au Togo : ventes, ravitaillements, dépenses et bilans. Les opérations restent dans IndexedDB, sur l'appareil.

## Développement

Il faut Node.js 22.12 ou plus.

```bash
npm install
npm run dev
npm test
npm run build
```

## État de la refonte

Le socle, le stockage, la navigation, l’accueil, les trois saisies, l’historique, les bilans et les réglages sont en place. La version compilée fonctionne hors ligne après une première visite (à tester avec `npm run build` puis `npm run preview`). L'APK se construit avec `apk-build/build.sh` (clé de signature à garder hors du dépôt). 

## Limites

L'application ne calcule ni bénéfice réel ni stock. Pas de chiffrement, de code PIN ni de synchronisation.
