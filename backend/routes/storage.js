const express = require('express');
const { 
  getAllStorageUnits,
  getStorageUnitById,
  createStorageUnit,
  updateStorageUnit,
  deleteStorageUnit
} = require('../controllers/storageController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Routes de lecture (tous les utilisateurs connectés)
router.get('/', authenticateToken, getAllStorageUnits);
router.get('/:id', authenticateToken, getStorageUnitById);

// Routes d'écriture (admin uniquement)
router.post('/', authenticateToken, requireAdmin, createStorageUnit);
router.put('/:id', authenticateToken, requireAdmin, updateStorageUnit);
router.delete('/:id', authenticateToken, requireAdmin, deleteStorageUnit);

module.exports = router;