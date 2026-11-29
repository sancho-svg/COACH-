# Coach — compléments fonctionnels proposés (v0.2)

Ces ajouts enrichissent les sept onglets existants. Ils ne suppriment aucune règle du cahier des charges de référence du 29 novembre 2026.

## Principes non négociables
- Toutes les données restent localement dans le navigateur, sous la clé `braquet-v1`.
- Aucun chiffre, capteur, watt, seuil, pente ou résultat n'est inventé.
- Distinguer données mesurées, calculées, saisies manuellement et indisponibles.
- Les recommandations expliquent leur raison et leur niveau de confiance.
- Une seule correction prioritaire à la fois après une sortie.
- Ne pas diagnostiquer une pathologie. En cas de douleur, malaise ou symptôme inhabituel, recommander l'arrêt de l'effort et un avis médical approprié.
- Les conseils de nutrition et d'hydratation restent généraux et adaptés à l'effort, sans prescription médicale.

## Ajouts dans les onglets existants

### Aujourd'hui
- Check-in facultatif : sommeil, énergie, fatigue ressentie, douleurs, motivation.
- Mise en regard des sensations avec les données COROS disponibles.
- Conseil du jour : séance prévue, adaptation éventuelle, raison de l'adaptation.
- Dialogue du coach limité à cet onglet, avec accès au carnet et aux réglages locaux.
- Alerte de prudence si fatigue élevée, récupération insuffisante ou douleur signalée.

### Entraînement
- Planification selon jours disponibles et jours libres explicites.
- Alternance endurance, sortie longue, travail en côte, force, vélocité, intensité et récupération.
- Bibliothèque de séances avec objectif, échauffement, blocs, récupération, retour au calme et grille de cadence.
- Renforcement progressif : gainage, stabilité, mobilité et jambes, sans placer une séance lourde avant une sortie clé.
- Statut prévu / fait / partiellement fait / non fait.
- Adaptation du programme à la charge récente et aux contraintes déclarées.
- Séances route et home trainer distinguées.

### Journal
- Import FIT, ZIP et GZ ; détection des fichiers contenus dans les archives.
- Contrôles de qualité : horodatage, trous, GPS, capteurs, pauses, distance et durée.
- Détection prudente des doublons le même jour ; fusion uniquement si date et proximité durée/distance le justifient.
- Analyse par pente et exclusion des segments trop courts selon la règle du cahier.
- Séparation stricte route / home trainer ; aucune VAM sur home trainer.
- Comparaison avec sorties antérieures et séances prévues.
- Courbes minute par minute et débriefing selon les quatre temps prescrits.

### Progression
- Vues mensuelle, glissante et depuis le 26 août 2025.
- Courbes séparées extérieur / home trainer : distance, durée, D+, vitesse, VAM, cadence, FC et puissance seulement si mesurée.
- Comparaisons de parcours et ascensions similaires.
- Mise en contexte météo lorsque disponible : vent, température et pluie.
- Records séparés route / home trainer.
- Indicateurs de régularité et charge, avec méthode explicitée et limites visibles.

### Observation
- Synthèse : progrès confirmés, stagnations, régressions probables et points de vigilance.
- Ne pas conclure sur une seule sortie isolée.
- Repérer dérive cardiaque, baisse d'efficacité à effort comparable, fatigue et séances manquées.
- Distinguer constat, hypothèse et recommandation.

### Objectif
- Un objectif mensuel prioritaire, mesurable et daté.
- Jalons vers le GF Colnago Mont Ventoux 2027.
- Préparation progressive : endurance, durée, ascension, gestion d'allure, ravitaillement et répétition en conditions spécifiques.
- Bilan mensuel synthétique avec indice expliqué et détail dépliable.
- Évaluer la faisabilité de 20 km/h sur 106 km sans promettre le résultat.

### Atelier
- Profil : âge, poids de départ et poids actuel, FC max/repos/seuil si connus, zones COROS.
- Objectif daté, contraintes et préférences.
- Grille progression / force fournie par le coureur, conservée à l'identique.
- Import/export complet du carnet et version de sauvegarde.
- Photo de séance COROS.
- Paramètres d'analyse, unités et fuseau Europe/Paris.

## Indicateurs coach à calculer lorsque les données sont disponibles
1. Volume hebdomadaire en durée, distance et D+.
2. Répartition des intensités à partir de zones effectivement configurées.
3. Charge d'entraînement documentée, sans faire passer un indicateur approximatif pour une mesure physiologique.
4. Rapport travail / récupération et tendance de fatigue.
5. Efficacité en côte par tranche de pente : vitesse, VAM, cadence et FC.
6. Comparaison de sorties similaires en contrôlant autant que possible parcours et météo.
7. Progression du poids uniquement à partir de pesées saisies, sans objectif de perte imposé.
8. Préparation spécifique : capacité à tenir la durée, grimper, s'alimenter et gérer l'allure.

## Conditions avant de qualifier l'application de complète
- Implémenter et tester le vrai parseur FIT et les archives ZIP/GZ.
- Obtenir le cahier des charges complet, notamment la suite de la grille de cadence interrompue dans le texte transmis.
- Tester les calculs sur plusieurs FIT connus, y compris capteurs absents et home trainer.
- Tester la persistance locale, l'export/import et la restauration.
- Héberger en HTTPS pour l'installation PWA Android.
- L'IA conversationnelle, si ajoutée, doit être clairement distinguée du moteur de calcul déterministe et ne jamais inventer de données.
