const { query } = require('../config/database');

const getAllStorageUnits = async (req, res) => {
  try {
    const { search } = req.query;
    
    let queryText = 'SELECT * FROM storage_units';
    let queryParams = [];
    
    if (search) {
      queryText += ' WHERE name ILIKE $1 OR model ILIKE $1 OR brand ILIKE $1';
      queryParams.push(`%${search}%`);
    }
    
    queryText += ' ORDER BY created_at DESC';

    const result = await query(queryText, queryParams);

    res.json({
      storageUnits: result.rows
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des baies de stockage:', error);
    res.status(500).json({
      error: 'Erreur lors de la récupération des baies de stockage'
    });
  }
};

const getStorageUnitById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      'SELECT * FROM storage_units WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Baie de stockage non trouvée'
      });
    }

    res.json({
      storageUnit: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur lors de la récupération de la baie de stockage:', error);
    res.status(500).json({
      error: 'Erreur lors de la récupération de la baie de stockage'
    });
  }
};

const createStorageUnit = async (req, res) => {
  try {
    const {
      name,
      model,
      brand,
      type,
      capacity,
      used,
      status = 'Actif',
      location,
      protocols = [],
      notes
    } = req.body;

    if (!name || !model || !type) {
      return res.status(400).json({
        error: 'Le nom, le modèle et le type sont requis'
      });
    }

    // Vérification de l'unicité du nom
    const existingStorage = await query(
      'SELECT id FROM storage_units WHERE name = $1',
      [name]
    );

    if (existingStorage.rows.length > 0) {
      return res.status(409).json({
        error: 'Une baie de stockage avec ce nom existe déjà'
      });
    }

    const result = await query(
      `INSERT INTO storage_units (name, model, brand, type, capacity, used, status, location, protocols, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [name, model, brand, type, capacity, used, status, location, protocols, notes]
    );

    res.status(201).json({
      message: 'Baie de stockage créée avec succès',
      storageUnit: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur lors de la création de la baie de stockage:', error);
    res.status(500).json({
      error: 'Erreur lors de la création de la baie de stockage'
    });
  }
};

const updateStorageUnit = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      model,
      brand,
      type,
      capacity,
      used,
      status,
      location,
      protocols,
      notes
    } = req.body;

    if (!name || !model || !type) {
      return res.status(400).json({
        error: 'Le nom, le modèle et le type sont requis'
      });
    }

    // Vérification de l'existence
    const existingStorage = await query(
      'SELECT id FROM storage_units WHERE id = $1',
      [id]
    );

    if (existingStorage.rows.length === 0) {
      return res.status(404).json({
        error: 'Baie de stockage non trouvée'
      });
    }

    // Vérification de l'unicité du nom
    const nameCheck = await query(
      'SELECT id FROM storage_units WHERE name = $1 AND id != $2',
      [name, id]
    );

    if (nameCheck.rows.length > 0) {
      return res.status(409).json({
        error: 'Une autre baie de stockage avec ce nom existe déjà'
      });
    }

    const result = await query(
      `UPDATE storage_units SET 
       name = $1, model = $2, brand = $3, type = $4, capacity = $5, used = $6,
       status = $7, location = $8, protocols = $9, notes = $10, updated_at = CURRENT_TIMESTAMP
       WHERE id = $11
       RETURNING *`,
      [name, model, brand, type, capacity, used, status, location, protocols, notes, id]
    );

    res.json({
      message: 'Baie de stockage mise à jour avec succès',
      storageUnit: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour de la baie de stockage:', error);
    res.status(500).json({
      error: 'Erreur lors de la mise à jour de la baie de stockage'
    });
  }
};

const deleteStorageUnit = async (req, res) => {
  try {
    const { id } = req.params;

    const existingStorage = await query(
      'SELECT id, name FROM storage_units WHERE id = $1',
      [id]
    );

    if (existingStorage.rows.length === 0) {
      return res.status(404).json({
        error: 'Baie de stockage non trouvée'
      });
    }

    await query('DELETE FROM storage_units WHERE id = $1', [id]);

    res.json({
      message: `Baie de stockage ${existingStorage.rows[0].name} supprimée avec succès`
    });

  } catch (error) {
    console.error('Erreur lors de la suppression de la baie de stockage:', error);
    res.status(500).json({
      error: 'Erreur lors de la suppression de la baie de stockage'
    });
  }
};

module.exports = {
  getAllStorageUnits,
  getStorageUnitById,
  createStorageUnit,
  updateStorageUnit,
  deleteStorageUnit
};