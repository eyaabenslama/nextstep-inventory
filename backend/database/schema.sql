-- Script de création de la base de données NextStep Inventory

-- Créer la base de données
CREATE DATABASE nextstep_inventory;

-- Se connecter à la base
\c nextstep_inventory

-- Table users
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'user',
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table servers
CREATE TABLE servers (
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
);

-- Table storage_units
CREATE TABLE storage_units (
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
);

-- Utilisateur admin par défaut (password: admin123)
INSERT INTO users (username, email, password_hash, role) 
VALUES ('admin', 'admin@nextstep.com', '$2a$12$AhUSZzLb5aiKZYZ6kMrxYeZM5EmGIxGCoYPnTVzG3SYXi.35Sz2Sa', 'admin');

-- Données de test pour serveurs
INSERT INTO servers (name, model, brand, cpu, ram, storage, status, location, ip_address) VALUES
('SRV-WEB-01', 'PowerEdge R740', 'Dell', 'Intel Xeon Gold 6248', '64 GB DDR4', '2x 1TB SSD', 'Actif', 'Baie A-01', '192.168.1.10'),
('SRV-DB-01', 'ProLiant DL380', 'HP', 'Intel Xeon Silver 4214', '128 GB DDR4', '4x 2TB HDD', 'Actif', 'Baie A-02', '192.168.1.11'),
('SRV-BACKUP-01', 'ThinkSystem SR650', 'Lenovo', 'AMD EPYC 7302P', '32 GB DDR4', '6x 4TB HDD', 'Maintenance', 'Baie B-01', '192.168.1.12'),
('SRV-OLD-01', 'PowerEdge R410', 'Dell', 'Intel Xeon E5620', '16 GB DDR3', '2x 500GB HDD', 'Hors service', 'Baie B-02', '192.168.1.15');

-- Données de test pour stockage
INSERT INTO storage_units (name, model, brand, type, capacity, used, status, location, protocols) VALUES
('SAN-PROD-01', 'FAS2750', 'NetApp', 'SAN', '48 TB', '32 TB', 'Actif', 'Baie C-01', ARRAY['iSCSI', 'FC']),
('NAS-BACKUP-01', 'RS4021xs+', 'Synology', 'NAS', '64 TB', '28 TB', 'Actif', 'Baie C-02', ARRAY['NFS', 'SMB']),
('SAN-DEV-01', 'DS4486', 'NetApp', 'SAN', '24 TB', '8 TB', 'Maintenance', 'Baie C-03', ARRAY['iSCSI']);