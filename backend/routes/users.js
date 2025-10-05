const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/database');

// Importez correctement le middleware
const { authenticateToken } = require('../middleware/auth');

// Récupérer tous les utilisateurs
router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await db.query('SELECT id, username, email, role, last_login, created_at FROM users ORDER BY created_at DESC');
    res.json({ users: result.rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Créer un utilisateur
router.post('/', authenticateToken, async (req, res) => {
  const { username, email, password, role } = req.body;
  
  try {
    const hashedPassword = await bcrypt.hash(password, 12);
    const result = await db.query(
      'INSERT INTO users (username, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, username, email, role, created_at',
      [username, email, hashedPassword, role || 'user']
    );
    res.status(201).json({ user: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Nom d\'utilisateur ou email déjà utilisé' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Modifier un utilisateur
router.put('/:id', authenticateToken, async (req, res) => {
  const { username, email, role, password } = req.body;
  
  try {
    let query, params;
    
    if (password && password.trim() !== '') {
      const hashedPassword = await bcrypt.hash(password, 12);
      query = 'UPDATE users SET username = $1, email = $2, role = $3, password_hash = $4, updated_at = NOW() WHERE id = $5 RETURNING id, username, email, role';
      params = [username, email, role, hashedPassword, req.params.id];
    } else {
      query = 'UPDATE users SET username = $1, email = $2, role = $3, updated_at = NOW() WHERE id = $4 RETURNING id, username, email, role';
      params = [username, email, role, req.params.id];
    }
    
    const result = await db.query(query, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }
    
    res.json({ user: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Supprimer un utilisateur
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await db.query('DELETE FROM users WHERE id = $1 RETURNING *', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }
    
    res.json({ message: 'Utilisateur supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;