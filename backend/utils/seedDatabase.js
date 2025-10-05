const bcrypt = require('bcryptjs');
const { query } = require('../config/database');
require('dotenv').config();

const seedDatabase = async () => {
  try {
    console.log('🌱 Insertion des données de test...');

    // Vérifier si des données existent déjà
    const userCount = await query('SELECT COUNT(*) FROM users');
    if (parseInt(userCount.rows[0].count) > 0) {
      console.log('⚠️  Des données existent déjà');
      return;
    }

    // 1. Utilisateur admin
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    const hashedPassword = await bcrypt.hash('admin123', saltRounds);
    
    await query(
      `INSERT INTO users (username, email, password_hash, role) 
       VALUES ($1, $2, $3, $4)`,
      ['admin', 'admin@nextstep.com', hashedPassword, 'admin']
    );

    // 2. Serveurs de test
    const servers = [
      {
        name: 'SRV-WEB-01',
        model: 'PowerEdge R740',
        brand: 'Dell',
        cpu: 'Intel Xeon Gold 6248',
        ram: '64 GB DDR4',
        storage: '2x 1TB SSD',
        status: 'Actif',
        location: 'Baie A-01',
        ip_address: '192.168.1.10',
        notes: 'Serveur web principal'
      },
      {
        name: 'SRV-DB-01',
        model: 'ProLiant DL380',
        brand: 'HP',
        cpu: 'Intel Xeon Silver 4214',
        ram: '128 GB DDR4',
        storage: '4x 2TB HDD',
        status: 'Actif',
        location: 'Baie A-02',
        ip_address: '192.168.1.11',
        notes: 'Serveur de base de données'
      },
      {
        name: 'SRV-BACKUP-01',
        model: 'ThinkSystem SR650',
        brand: 'Lenovo',
        cpu: 'AMD EPYC 7302P',
        ram: '32 GB DDR4',
        storage: '6x 4TB HDD',
        status: 'Maintenance',
        location: 'Baie B-01',
        ip_address: '192.168.1.12',
        notes: 'Serveur de sauvegarde'
      },
      {
        name: 'SRV-OLD-01',
        model: 'PowerEdge R410',
        brand: 'Dell',
        cpu: 'Intel Xeon E5620',
        ram: '16 GB DDR3',
        storage: '2x 500GB HDD',
        status: 'Hors service',
        location: 'Baie B-02',
        ip_address: '192.168.1.15',
        notes: 'Serveur défaillant à remplacer'
      }
    ];

    for (const server of servers) {
      await query(
        `INSERT INTO servers (name, model, brand, cpu, ram, storage, status, location, ip_address, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [server.name, server.model, server.brand, server.cpu, server.ram, 
         server.storage, server.status, server.location, server.ip_address, server.notes]
      );
    }

    // 3. Baies de stockage
    const storageUnits = [
      {
        name: 'SAN-PROD-01',
        model: 'FAS2750',
        brand: 'NetApp',
        type: 'SAN',
        capacity: '48 TB',
        used: '32 TB',
        status: 'Actif',
        location: 'Baie C-01',
        protocols: ['iSCSI', 'FC'],
        notes: 'Stockage principal production'
      },
      {
        name: 'NAS-BACKUP-01',
        model: 'RS4021xs+',
        brand: 'Synology',
        type: 'NAS',
        capacity: '64 TB',
        used: '28 TB',
        status: 'Actif',
        location: 'Baie C-02',
        protocols: ['NFS', 'SMB'],
        notes: 'NAS pour sauvegardes'
      },
      {
        name: 'SAN-DEV-01',
        model: 'DS4486',
        brand: 'NetApp',
        type: 'SAN',
        capacity: '24 TB',
        used: '8 TB',
        status: 'Maintenance',
        location: 'Baie C-03',
        protocols: ['iSCSI'],
        notes: 'Stockage développement'
      }
    ];

    for (const storage of storageUnits) {
      await query(
        `INSERT INTO storage_units (name, model, brand, type, capacity, used, status, location, protocols, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [storage.name, storage.model, storage.brand, storage.type, storage.capacity, 
         storage.used, storage.status, storage.location, storage.protocols, storage.notes]
      );
    }

    console.log('✅ Données de test insérées !');
    console.log(`👤 Utilisateur admin créé`);
    console.log(`🖥️  ${servers.length} serveurs créés`);
    console.log(`💾 ${storageUnits.length} baies de stockage créées`);
    console.log('\n🔐 Compte de test:');
    console.log('   Username: admin');
    console.log('   Password: admin123');

  } catch (error) {
    console.error('❌ Erreur lors de l\'insertion:', error);
    throw error;
  }
};

// Si ce fichier est exécuté directement
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('🎉 Base de données initialisée !');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Erreur:', error);
      process.exit(1);
    });
}

module.exports = { seedDatabase };