# ABLONI-To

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

Le socle, le stockage, la navigation, l’accueil, les trois saisies, l’historique et les bilans sont en place. Les autres écrans, le cache hors ligne et l'application Android restent à faire. Le script `apk-build/build.sh` ne fonctionne plus avec la nouvelle structure. La version d'origine reste sur la branche `main`.

## Limites

L'application ne calcule ni bénéfice réel ni stock. Pas de chiffrement, de code PIN ni de synchronisation.
