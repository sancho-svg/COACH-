# Coach — prototype fonctionnel v0.3

## Déjà fonctionnel
- Application web progressive mobile, 7 onglets et interface installable sous HTTPS.
- Stockage local navigateur `braquet-v1`, import/export JSON.
- Profil et objectif Ventoux configurables, check-in quotidien (sommeil, énergie, fatigue, motivation, douleur).
- Planification séances et jours libres, bibliothèque de séances, statut fait/prévu.
- Import de FIT brut, ZIP standard contenant FIT, et GZ (selon support navigateur).
- Décodage basique des messages FIT Record; calcul distance/durée/vitesse moyenne/D+/FC/cadence/power si champ standard présent.
- Estimation des pentes par échantillons altitude/distance, agrégation par plage, VAM calculée sur segments retenus.
- Journal, débrief automatique prudent, vue mensuelle, conseils de base, sauvegarde/export.

## À valider et à développer
- Test du décodage avec fichiers FIT réels COROS Dura (champs, timestamps, pauses, CRC, variants).
- Smoothing altitude/GPS, segments de pente robustes et durée d'une minute; les résultats actuels sont approximatifs et ne doivent pas être considérés comme l'analyse officielle définitive.
- Comparaison de sorties sur parcours/météo comparables, graphiques minute par minute et records.
- Coach intelligent approfondi : charge, récupération, adaptation du plan, conseils contextualisés, stratégie nutrition, météo. Le moteur actuel reste une logique locale simple, pas une IA.
- La grille de cadence dans Atelier est **provisoire**, le cahier section 7 reçu est incomplet. Elle est éditable et ne doit pas servir de référence officielle avant la réception de la grille complète.
- ZIP/GZ et FIT avec développeur-fields / variantes non standards peuvent échouer.

## Installer sur Android
1. Publier le dossier `Coach` sur un hébergement HTTPS statique (par ex. GitHub Pages).
2. Ouvrir le site dans Chrome Android.
3. Menu ⋮ → Installer l'application / Ajouter à l'écran d'accueil.
4. Exporter régulièrement depuis Atelier; le transfert vers un autre appareil se fait par fichier JSON.

## Données
Données sauvegardées dans LocalStorage, clé `braquet-v1`. Pas de compte, pas de serveur de données. Le stockage navigateur peut être effacé : exporter périodiquement une copie.
