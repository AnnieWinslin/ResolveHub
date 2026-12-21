const mysql = require('mysql2/promise');

let pool = null;

const getConfig = () => ({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'resolvehub',
});

const getPool = () => {
  if (!pool) {
    throw new Error('Database pool is not initialized. Call connectDB() first.');
  }
  return pool;
};

const initializeTables = async (activePool) => {
  await activePool.query(`
    CREATE TABLE IF NOT EXISTS \`users\` (
      \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
      \`name\` VARCHAR(80) NOT NULL,
      \`email\` VARCHAR(160) NOT NULL,
      \`password\` VARCHAR(255) NOT NULL,
      \`role\` ENUM('employee', 'admin') NOT NULL DEFAULT 'employee',
      \`department\` VARCHAR(60) NOT NULL DEFAULT 'General',
      \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (\`id\`),
      UNIQUE KEY \`uq_users_email\` (\`email\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await activePool.query(`
    CREATE TABLE IF NOT EXISTS \`tickets\` (
      \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
      \`ticket_id\` VARCHAR(20) NOT NULL,
      \`title\` VARCHAR(120) NOT NULL,
      \`description\` TEXT NOT NULL,
      \`category\` ENUM(
        'IT Support',
        'Software',
        'Hardware',
        'Network',
        'HR',
        'Facilities',
        'Access & Security',
        'Other'
      ) NOT NULL DEFAULT 'IT Support',
      \`priority\` ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
      \`status\` ENUM('Open', 'In Progress', 'Resolved') NOT NULL DEFAULT 'Open',
      \`created_by\` INT UNSIGNED NOT NULL,
      \`admin_note\` TEXT NULL,
      \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (\`id\`),
      UNIQUE KEY \`uq_tickets_ticket_id\` (\`ticket_id\`),
      KEY \`idx_tickets_created_by\` (\`created_by\`),
      KEY \`idx_tickets_status\` (\`status\`),
      KEY \`idx_tickets_priority\` (\`priority\`),
      CONSTRAINT \`fk_tickets_created_by\`
        FOREIGN KEY (\`created_by\`) REFERENCES \`users\` (\`id\`)
        ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
};

const connectDB = async () => {
  const { host, port, user, password, database } = getConfig();
  const safeDbName = database.replace(/[^a-zA-Z0-9_]/g, '') || 'resolvehub';

  try {
    // First connect without a database so we can create it if it does not exist yet
    const setupConnection = await mysql.createConnection({ host, port, user, password });
    await setupConnection.query(
      `CREATE DATABASE IF NOT EXISTS \`${safeDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await setupConnection.end();

    pool = mysql.createPool({
      host,
      port,
      user,
      password,
      database: safeDbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    await initializeTables(pool);
    console.log(`MySQL Connected: ${host}:${port}/${safeDbName}`);
    return pool;
  } catch (error) {
    console.error(`MySQL Connection Error: ${error.message}`);
    console.error('Check that MySQL is running and DB_HOST, DB_PORT, DB_USER, DB_PASSWORD are correct in backend/.env');
    process.exit(1);
  }
};

const checkDBHealth = async () => {
  if (!pool) return 'disconnected';
  try {
    await pool.query('SELECT 1');
    return 'connected';
  } catch {
    return 'error';
  }
};

const closeDB = async () => {
  if (pool) {
    await pool.end();
    pool = null;
  }
};

module.exports = { connectDB, getPool, checkDBHealth, closeDB };
