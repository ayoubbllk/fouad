# Hi Tech & Accessories — Backend

## Base de données SQLite

Le fichier de base de données est créé automatiquement dans `data/hitech.db`.

### Initialisation

```bash
npm run db:seed
```

Ou au premier appel API (auto-seed).

### Compte admin par défaut

- **URL** : http://localhost:3000/admin/login
- **Email** : admin@hitech.dz
- **Mot de passe** : admin123

> Changez ce mot de passe en production.

## API Publique

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/products?locale=fr&category=serrures` | Liste des produits |
| GET | `/api/products/[id]?locale=ar` | Détail produit |
| POST | `/api/orders` | Créer une commande |
| GET | `/api/blog?locale=fr` | Articles blog |
| GET | `/api/blog/[slug]` | Article par slug |
| POST | `/api/contact` | Message contact |
| POST | `/api/quotes` | Demande de devis |
| POST | `/api/newsletter` | Inscription newsletter |

## API Admin (authentification requise)

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/admin/login` | Connexion |
| GET | `/api/admin/dashboard` | Statistiques |
| GET/POST | `/api/admin/products` | Gestion produits |
| PATCH/DELETE | `/api/admin/products/[id]` | Modifier/supprimer |
| GET | `/api/admin/orders` | Liste commandes |
| PATCH | `/api/admin/orders/[id]` | Changer statut |
| GET/POST | `/api/admin/stock` | Gestion stock |
| GET/POST | `/api/admin/blog` | Gestion blog |
| GET/POST | `/api/admin/accounting` | Comptabilité |

## Modules

- **Produits** : CRUD, stock, traductions FR/AR
- **Commandes** : création, statuts, déduction stock automatique
- **Stock** : entrées, sorties, ajustements, historique
- **Blog** : articles, publication/brouillon
- **Comptabilité** : revenus, dépenses, remboursements, bénéfice
