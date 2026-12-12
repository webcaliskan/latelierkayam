# Migration des catégories et collections

La migration conserve les IDs historiques des catégories prédéfinies et crée les entrées manquantes sous `atelier-kayam/categories`. Les catégories historiques inconnues sont converties en noms lisibles; les produits sans catégorie sont classés dans « Sans catégorie ». Les produits sans collection reçoivent `notre-selection`. Le script applique les mises à jour en une seule opération RTDB et peut être relancé sans dupliquer les entrées.

## Étapes

1. Vérifier qu'un compte administrateur Firebase peut se connecter au back-office.
2. Publier `database.rules.json` dans Firebase Realtime Database.
3. Ajouter temporairement `FIREBASE_ADMIN_EMAIL` et `FIREBASE_ADMIN_PASSWORD` à `.env.local` (ne pas les committer).
4. Depuis `latelier-kayam`, lancer `npm run migrate:categories` et vérifier le résumé puis le message de réussite.
5. Supprimer ces deux variables de `.env.local`, puis déployer l'application.
6. Dans l'admin, contrôler les catégories et quelques fiches produit avant de reprendre les modifications.

Le compte utilisé doit déjà avoir `atelier-kayam/admins/<UID> = true`. Le script ne supprime pas de produit ni d'image. Il interrompt toute la migration avant écriture si deux anciennes catégories distinctes produisent le même slug.

## Vérifications manuelles

- Créer une catégorie depuis le select d'ajout produit et depuis la page « Gérer les catégories ».
- Créer une variante du même nom avec une casse différente ou des espaces superflus; l'API doit répondre « Une catégorie porte déjà ce nom. »
- Tenter de supprimer une catégorie liée à des produits; la suppression doit être désactivée dans l'interface et refusée par l'API.
- Réaffecter un produit, supprimer la catégorie devenue vide, puis renommer une autre catégorie utilisée et vérifier que les produits suivent le nouvel ID.
- Modifier la collection d'un produit et vérifier le badge sur sa carte et sa fiche, ainsi que sa présence dans la bonne page.
- Tester les deux liens du menu desktop et mobile, les liens du footer, les filtres par catégorie et la redirection `/catalogue` vers `/notre-selection`.
- Ouvrir `/sitemap.xml` et confirmer la présence de `/nos-creations` et `/notre-selection`.