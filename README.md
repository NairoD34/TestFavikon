# Test Technique - Intégration Unipile

Application permettant de connecter des comptes Email (Gmail, Outlook) et Social Media (Instagram, LinkedIn) via l'API Unipile.

## Prérequis

- Node.js (v18+)
- npm

## Installation

### 1. Cloner le projet

```bash
git clone <repo-url>
cd test_favikon
```

### 2. Installer les dépendances du backend

```bash
cd backend
npm install
```

### 3. Installer les dépendances du frontend

```bash
cd ../frontend
npm install
```

## Lancement

Ouvrir **2 terminaux** :

### Terminal 1 - Backend (port 3001)

```bash
cd backend
npm run dev
```

### Terminal 2 - Frontend (port 5173)

```bash
cd frontend
npm run dev
```

Ouvrir http://localhost:5173 dans le navigateur.

## Structure du projet

```
test_favikon/
├── backend/                 # Serveur Express (proxy API Unipile)
│   ├── src/
│   │   └── server.ts        # Point d'entrée du serveur
│   ├── .env                 # Variables d'environnement (API key)
│   └── package.json
│
├── frontend/                # Application React TypeScript
│   ├── src/
│   │   ├── components/
│   │   │   ├── Connections.tsx   # Composant principal
│   │   │   └── Connections.css
│   │   ├── services/
│   │   │   └── api.ts            # Service API
│   │   └── App.tsx
│   └── package.json
│
└── README.md
```

## Fonctionnalités

- Connexion de comptes Gmail et Outlook
- Connexion de comptes Instagram et LinkedIn
- Affichage des comptes connectés avec badge "Connected"
- Déconnexion des comptes
- Limite de 2 comptes pour les réseaux sociaux (avec message d'upgrade)

## API Endpoints (Backend)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/accounts` | Liste les comptes connectés |
| POST | `/api/auth/link` | Génère un lien OAuth |
| DELETE | `/api/accounts/:id` | Déconnecte un compte |

## Technologies

- **Frontend** : React, TypeScript, Vite
- **Backend** : Express, TypeScript, Node.js
- **API externe** : Unipile
