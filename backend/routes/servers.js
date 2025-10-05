const express = require('express');
const { 
  getAllServers,
  getServerById,
  createServer,
  updateServer,
  deleteServer
} = require('../controllers/serverController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Routes de lecture (tous les utilisateurs connectés)
router.get('/', authenticateToken, getAllServers);
router.get('/:id', authenticateToken, getServerById);

// Routes d'écriture (admin uniquement)
router.post('/', authenticateToken, requireAdmin, createServer);
router.put('/:id', authenticateToken, requireAdmin, updateServer);
router.delete('/:id', authenticateToken, requireAdmin, deleteServer);

module.exports = router;