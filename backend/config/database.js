const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('connect', () => {
  console.log('✅ Connexion à PostgreSQL établie');
});

pool.on('error', (err) => {
  console.error('❌ Erreur de connexion PostgreSQL:', err);
});

const query = async (text, params) => {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result;
  } catch (error) {
    console.error('❌ Erreur de requête SQL:', error);
    throw error;
  } finally {
    client.release();
  }
};

const initDatabase = async () => {
  const client = await pool.connect();
  
  try {
    console.log('🔧 Initialisation de la base de données...');

    // Table des utilisateurs
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'user',
        last_login TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Table des serveurs
    await client.query(`
      CREATE TABLE IF NOT EXISTS servers (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        model VARCHAR(100) NOT NULL,
        brand VARCHAR(50),
        cpu VARCHAR(100),
        ram VARCHAR(50),
        storage VARCHAR(200),
        status VARCHAR(20) DEFAULT 'Actif',
        location VARCHAR(100),
        ip_address INET,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Table des baies de stockage
    await client.query(`
      CREATE TABLE IF NOT EXISTS storage_units (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        model VARCHAR(100) NOT NULL,
        brand VARCHAR(50),
        type VARCHAR(20) NOT NULL,
        capacity VARCHAR(50),
        used VARCHAR(50),
        status VARCHAR(20) DEFAULT 'Actif',
        location VARCHAR(100),
        protocols TEXT[],
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('✅ Tables créées avec succès');
  } catch (err) {
    console.error('❌ Erreur lors de l\'initialisation:', err);
    throw err;
  } finally {
    client.release();
  }
};

module.exports = {
  pool,
  query,
  initDatabase
};