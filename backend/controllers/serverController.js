const { query } = require('../config/database');

const getAllServers = async (req, res) => {
  try {
    const { search } = req.query;
    
    let queryText = 'SELECT * FROM servers';
    let queryParams = [];
    
    if (search) {
      queryText += ' WHERE name ILIKE $1 OR model ILIKE $1 OR brand ILIKE $1';
      queryParams.push(`%${search}%`);
    }
    
    queryText += ' ORDER BY created_at DESC';

    const result = await query(queryText, queryParams);

    res.json({
      servers: result.rows
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des serveurs:', error);
    res.status(500).json({
      error: 'Erreur lors de la récupération des serveurs'
    });
  }
};

const getServerById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      'SELECT * FROM servers WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Serveur non trouvé'
      });
    }

    res.json({
      server: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur lors de la récupération du serveur:', error);
    res.status(500).json({
      error: 'Erreur lors de la récupération du serveur'
    });
  }
};

const createServer = async (req, res) => {
  try {
    const {
      name,
      model,
      brand,
      cpu,
      ram,
      storage,
      status = 'Actif',
      location,
      ip_address,
      notes
    } = req.body;

    if (!name || !model) {
      return res.status(400).json({
        error: 'Le nom et le modèle sont requis'
      });
    }

    // Vérification de l'unicité du nom
    const existingServer = await query(
      'SELECT id FROM servers WHERE name = $1',
      [name]
    );

    if (existingServer.rows.length > 0) {
      return res.status(409).json({
        error: 'Un serveur avec ce nom existe déjà'
      });
    }

    const result = await query(
      `INSERT INTO servers (name, model, brand, cpu, ram, storage, status, location, ip_address, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [name, model, brand, cpu, ram, storage, status, location, ip_address, notes]
    );

    res.status(201).json({
      message: 'Serveur créé avec succès',
      server: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur lors de la création du serveur:', error);
    res.status(500).json({
      error: 'Erreur lors de la création du serveur'
    });
  }
};

const updateServer = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      model,
      brand,
      cpu,
      ram,
      storage,
      status,
      location,
      ip_address,
      notes
    } = req.body;

    if (!name || !model) {
      return res.status(400).json({
        error: 'Le nom et le modèle sont requis'
      });
    }

    // Vérification de l'existence
    const existingServer = await query(
      'SELECT id FROM servers WHERE id = $1',
      [id]
    );

    if (existingServer.rows.length === 0) {
      return res.status(404).json({
        error: 'Serveur non trouvé'
      });
    }

    // Vérification de l'unicité du nom
    const nameCheck = await query(
      'SELECT id FROM servers WHERE name = $1 AND id != $2',
      [name, id]
    );

    if (nameCheck.rows.length > 0) {
      return res.status(409).json({
        error: 'Un autre serveur avec ce nom existe déjà'
      });
    }

    const result = await query(
      `UPDATE servers SET 
       name = $1, model = $2, brand = $3, cpu = $4, ram = $5, storage = $6,
       status = $7, location = $8, ip_address = $9, notes = $10, updated_at = CURRENT_TIMESTAMP
       WHERE id = $11
       RETURNING *`,
      [name, model, brand, cpu, ram, storage, status, location, ip_address, notes, id]
    );

    res.json({
      message: 'Serveur mis à jour avec succès',
      server: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour du serveur:', error);
    res.status(500).json({
      error: 'Erreur lors de la mise à jour du serveur'
    });
  }
};

const deleteServer = async (req, res) => {
  try {
    const { id } = req.params;

    const existingServer = await query(
      'SELECT id, name FROM servers WHERE id = $1',
      [id]
    );

    if (existingServer.rows.length === 0) {
      return res.status(404).json({
        error: 'Serveur non trouvé'
      });
    }

    await query('DELETE FROM servers WHERE id = $1', [id]);

    res.json({
      message: `Serveur ${existingServer.rows[0].name} supprimé avec succès`
    });

  } catch (error) {
    console.error('Erreur lors de la suppression du serveur:', error);
    res.status(500).json({
      error: 'Erreur lors de la suppression du serveur'
    });
  }
};

module.exports = {
  getAllServers,
  getServerById,
  createServer,
  updateServer,
  deleteServer
};