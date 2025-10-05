# NextStep Inventory

Application web de gestion d'inventaire IT pour serveurs et baies de stockage.

## Technologies

- Frontend : React.js, Tailwind CSS
- Backend : Node.js, Express.js
- Base de données : PostgreSQL
- Authentification : JWT + bcrypt

## Prérequis

- Node.js v14+
- PostgreSQL v12+
- npm

## Installation

### 1. Cloner le projet

git clone https://github.com/votre-username/nextstep-inventory.git
cd nextstep-inventory

### 2. Base de données

Créez la base de données et exécutez le script SQL :

psql -U postgres
\i backend/database/schema.sql

### 3. Backend

cd backend
npm install
cp .env.example .env

Modifiez le fichier .env avec vos paramètres :

DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe
DB_NAME=nextstep_inventory
DB_PORT=5432
PORT=3001
JWT_SECRET=votre_cle_secrete
FRONTEND_URL=http://localhost:3000

Démarrez le backend :

node server.js

### 4. Frontend

Nouveau terminal :

cd frontend
npm install
npm start

Application accessible sur http://localhost:3000

## Identifiants de test

- Username : admin
- Password : admin123

## Fonctionnalités

### Tous les utilisateurs
- Visualisation des équipements
- Recherche
- Statistiques

### Administrateurs uniquement
- Gestion CRUD des équipements
- Gestion des utilisateurs
- Outils de base de données
- Logs de sécurité

## Structure

nextstep-inventory/
├── frontend/           # React
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/
└── backend/            # Node.js API
    ├── controllers/
    ├── routes/
    └── server.js

## API Endpoints

### Authentification
- POST /api/auth/login
- GET /api/auth/me

### Serveurs
- GET /api/servers
- POST /api/servers (admin)
- PUT /api/servers/:id (admin)
- DELETE /api/servers/:id (admin)

### Stockage
- GET /api/storage
- POST /api/storage (admin)
- PUT /api/storage/:id (admin)
- DELETE /api/storage/:id (admin)

### Utilisateurs
- GET /api/users (admin)
- POST /api/users (admin)
- PUT /api/users/:id (admin)
- DELETE /api/users/:id (admin)

