# Exercices compta-finance

Site d'entraînement en comptabilité et finance (DCG, DSCG, agrégation d'économie et gestion option B, session 2027), accessible par **abonnement mensuel** avec un pseudo et un code.

## Contenu du dépôt

- `public/` : les pages visibles par tous (identification, « Mon compte », gestion, CGV, mentions légales).
- `netlify/` : le code du serveur. Les exercices sont dans `netlify/lib/contenu.mjs` et ne sont envoyés qu'aux comptes dont l'accès est actif.
- `sources/` : les fichiers de travail des exercices.
- `tests/` : les essais automatiques, avec un faux Stripe et un faux Claude.

**Ce dépôt doit être privé** : tant qu'il est public, n'importe qui peut lire les exercices sans payer.

## Mise en ligne

1. **GitHub** : Settings > General > Danger Zone > Change visibility > **Private**.
2. **Stripe** (stripe.com), d'abord en environnement de test : Catalogue de produits > Ajouter un produit « Accès Exercices compta-finance », tarif **récurrent, 7,99 €, mensuel**. Copier l'identifiant du tarif (`price_…`) et la clé secrète (Développeurs > Clés API).
3. **Netlify** (app.netlify.com) : Add new project > Import an existing project > GitHub, choisir ce dépôt, garder les réglages proposés.
4. **Netlify** : Project configuration > Environment variables, ajouter :

| Nom | Valeur |
|---|---|
| `STRIPE_SECRET_KEY` | la clé secrète Stripe |
| `STRIPE_PRICE_ID` | l'identifiant du tarif, `price_…` |
| `ADMIN_CODE` | un code long de votre choix (12 caractères au moins) pour la page `/gestion.html` |

5. Relancer un déploiement (Deploys > Trigger deploy), puis tester un achat avec la carte de test Stripe `4242 4242 4242 4242`.
6. **Tuteur IA** (facultatif) : sur platform.claude.com, créer un compte, acheter un petit crédit, laisser la recharge automatique désactivée et fixer un plafond de dépense mensuel, puis créer une clé API. L'ajouter dans Netlify sous le nom `TUTEUR_CLE_CLAUDE`, puis redéployer. Sans cette clé, le tuteur reste masqué. `TUTEUR_QUOTA` (facultatif) change le nombre de questions par mois et par abonné, 100 par défaut ; dans ce cas, modifier aussi l'article 2 des CGV.
7. Compléter les passages surlignés de `public/cgv.html` et `public/mentions-legales.html`.
8. Passer Stripe en mode réel : recréer le tarif, remplacer les deux valeurs Stripe dans Netlify, redéployer. Dans Stripe, activer les e-mails de reçu et de remboursement (Paramètres > E-mails clients).

Ne jamais écrire ces clés dans les fichiers du dépôt.

## Changer le prix

Créer un nouveau tarif dans Stripe, puis remplacer `STRIPE_PRICE_ID` dans Netlify et redéployer. Le prix affiché suit automatiquement. Les abonnés existants gardent leur ancien prix.

## Gestion courante

`/gestion.html` permet de voir les comptes, offrir un accès, donner un nouveau code à quelqu'un qui l'a oublié et suspendre un compte. Avant de donner un nouveau code, vérifier que la demande vient de l'adresse e-mail de paiement affichée dans la liste.

## Pour un développeur

```
npm install
npm test                               # parcours complet, faux Stripe
npm run local                          # site local sur http://localhost:8888
python3 sources/build-netlify.py .     # après une modification de sources/
```
