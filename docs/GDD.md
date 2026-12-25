# K typer — Game Design Document

Document **déduit du code** le 2026-12-25 : il décrit ce qui existe, pas des intentions. Les points inconnus (§9) sont à compléter avec le propriétaire via `/grilling`. Les valeurs font foi dans les constantes en tête de `script.js`.

## 1. En bref
Jeu incrémental solo, en français, dans le navigateur : taper les mots affichés rapporte de l'**Essence**, qui sert à invoquer des créatures ; elles produisent de l'Essence en continu, se fusionnent, et une Renaissance relance la partie avec un bonus permanent.

## 2. Boucle
1. Taper des mots → Essence et combo.
2. Invoquer des créatures → production continue et pouvoirs passifs.
3. Fusionner et acheter des améliorations → gains plus élevés.
4. Renaissance → étoiles (bonus permanent), puis recommencer.

21 objectifs successifs, chacun avec une récompense, guident la partie et ouvrent les onglets : Invoquer (dès le début), Boutique (après 3 objectifs), Bestiaire (5), Fusion (6), Étoiles (16). Après une Renaissance, tous les onglets sont ouverts.

## 3. Mots
- 4 mots affichés au plus (7 avec les améliorations), un nouveau toutes les 1,8 s, visibles 8 s ; des passifs modifient ces deux durées.
- Un mot se valide dès qu'il est complet, sans tenir compte des accents ni des majuscules. La tolérance aux fautes (passif) demande Entrée ou espace.
- Gain : une Essence par lettre, augmentée par la production (+10 % par Essence/s), les bonus, le combo, les étoiles et la frénésie.
- Combo : +0,1 au multiplicateur par mot, plafond ×3 (×5 avec les améliorations). Un mot expiré divise le combo par deux.
- Mot doré : 3 % de chance (13 % au plus), gain ×5.

## 4. Créatures
- 23 créatures : 7 par invocation, 16 par fusion. Raretés : commune, rare, épique, légendaire, mythique.
- Invocation : 50 Essence, ×1,2 à chaque tirage payant ; tirage par 10 ; un tirage gratuit toutes les 10 min. Oracle : 2 % de chance, garanti au 20e tirage.
- Passifs : gain par mot, mots longs, tolérance aux fautes, écho, durée d'affichage, fréquence des mots, critique, production. Ils se cumulent jusqu'à 5 exemplaires, sauf la tolérance aux fautes (la meilleure compte).
- Fusion : deux créatures différentes sont consommées pour en donner une. Le bestiaire révèle un ingrédient en indice.

## 5. Bulles bonus
Après 4 objectifs, environ toutes les 75 s, visibles 9 s. Bonus tiré au sort : frénésie (×3 pendant 20 s), pluie d'Essence, combo +10, tirage gratuit.

## 6. Boutique
Six améliorations : Essence par mot, production, mots affichés (3 niveaux), combo maximal (4), chance de mot doré (5), fréquence des bulles (4).

## 7. Renaissance
- Étoiles totales = racine carrée de l'Essence récoltée depuis le début / 1 million, arrondie en dessous ; +10 % par étoile sur la production et les mots.
- Perdus : Essence, créatures, améliorations. Gardés : bestiaire, recettes, objectifs, statistiques.

## 8. Temps et sauvegarde
- Sauvegarde automatique dans le navigateur (toutes les 10 s et à chaque action importante).
- Production hors ligne plafonnée à 8 h, annoncée au retour après 30 s d'absence.
- Les parties repartent de zéro à chaque version déployée (AGENTS.md §5).

## 9. Points inconnus (à compléter avec `/grilling`)
- Public visé et sensation recherchée.
- Durée voulue d'une session, et temps avant la première Renaissance.
- Confort sur téléphone : le jeu demande le clavier virtuel, qui cache une partie de l'écran. Quelle expérience mobile est voulue ?
- Équilibrage : quelles valeurs sont réglées, lesquelles sont provisoires ?
- But de fin de partie, une fois les objectifs et le bestiaire terminés.
- Nom : l'ancien AGENTS.md disait « Digital InKrementation », le jeu affiche « K typer ».
- Prochaines étapes et fonctionnalités prévues.
