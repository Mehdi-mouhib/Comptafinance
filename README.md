# Exercices compta-finance

Site d'entraînement en comptabilité et finance pour l'agrégation d'économie et gestion (option B, session 2027) et les UE du DCG et du DSCG.
Les exercices sont générés à la demande, avec trois niveaux, une correction automatique et un corrigé détaillé. Le site comprend aussi des fiches de cours, un onglet Méthode, un parcours d'agrégation et des épreuves blanches.

Le tuteur IA (aide de Claude sur chaque exercice) ne fonctionne que dans la version hébergée sur claude.ai : ici, son bouton reste masqué automatiquement.

## Contenu du dépôt

- `index.html` : le site complet, prêt à être mis en ligne (un seul fichier, sans base de données).
- `fonts/` : les polices, hébergées avec le site (aucun appel à Google).
- `mentions-legales.html` : les mentions légales, **à compléter** (nom et contact de l'éditeur).
- `netlify.toml` : la configuration pour Netlify.
- `sources/` : les fichiers de travail qui servent à construire `index.html`.

## Mise en ligne avec Netlify (gratuit)

1. Sur https://app.netlify.com : **Add new site** > **Import an existing project** > **GitHub**, puis choisir ce dépôt.
2. Ne rien changer aux réglages et cliquer sur **Deploy**.
3. Chaque modification envoyée sur GitHub met ensuite le site à jour automatiquement.

## Reconstruire le site à partir des sources

```
cd sources
python3 build-netlify.py ..
```
