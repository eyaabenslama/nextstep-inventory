const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { initDatabase } = require('./config/database');

// Import des routes
const authRoutes = require('./routes/auth');
const serverRoutes = require('./routes/servers');
const storageRoutes = require('./routes/storage');
const userRoutes = require('./routes/users');  // ← AJOUTÉ

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares de sécurité
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Configuration CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting global
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // 1000 requêtes max par IP
  message: {
    error: 'Trop de requêtes, réessayez plus tard'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(globalLimiter);

// Middlewares de parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Middleware de logging
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`${timestamp} - ${req.method} ${req.path} - IP: ${req.ip}`);
  next();
});

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/servers', serverRoutes);
app.use('/api/storage', storageRoutes);
app.use('/api/users', userRoutes);  // ← AJOUTÉ

// Route de santé
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'NextStep Inventory API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Route par défaut avec documentation
app.get('/', (req, res) => {
  res.json({ 
    message: 'NextStep Inventory API',
    version: '1.0.0',
    endpoints: {
      auth: {
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me',
        logout: 'POST /api/auth/logout',
        test: 'GET /api/auth/test'
      },
      servers: {
        getAll: 'GET /api/servers',
        getById: 'GET /api/servers/:id',
        create: 'POST /api/servers (admin)',
        update: 'PUT /api/servers/:id (admin)',
        delete: 'DELETE /api/servers/:id (admin)'
      },
      storage: {
        getAll: 'GET /api/storage',
        getById: 'GET /api/storage/:id',
        create: 'POST /api/storage (admin)',
        update: 'PUT /api/storage/:id (admin)',
        delete: 'DELETE /api/storage/:id (admin)'
      },
      users: {  // ← AJOUTÉ
        getAll: 'GET /api/users',
        create: 'POST /api/users',
        update: 'PUT /api/users/:id',
        delete: 'DELETE /api/users/:id'
      },
      utils: {
        health: 'GET /api/health'
      }
    },
    examples: {
      login: {
        url: 'POST /api/auth/login',
        body: {
          username: 'admin',
          password: 'admin123'
        }
      }
    }
  });
});

// Middleware de gestion d'erreurs
app.use((err, req, res, next) => {
  console.error('Erreur serveur:', err);
  
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'JSON invalide'
    });
  }

  res.status(500).json({ 
    error: 'Erreur interne du serveur',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Middleware pour les routes non trouvées
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Route non trouvée',
    path: req.originalUrl
  });
});

// Démarrage du serveur
const startServer = async () => {
  try {
    console.log('Démarrage du serveur NextStep Inventory...');
    
    await initDatabase();
    
    app.listen(PORT, () => {
      console.log(`Serveur NextStep Inventory démarré !`);
      console.log(`API: http://localhost:${PORT}`);
      console.log(`Santé: http://localhost:${PORT}/api/health`);
      console.log(`Documentation: http://localhost:${PORT}`);
      console.log(`Prêt à recevoir des requêtes`);
    });
  } catch (error) {
    console.error('Erreur lors du démarrage:', error);
    process.exit(1);
  }
};

// Gestion propre de l'arrêt
process.on('SIGINT', () => {
  console.log('\nArrêt du serveur...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nArrêt du serveur...');
  process.exit(0);
});

startServer();