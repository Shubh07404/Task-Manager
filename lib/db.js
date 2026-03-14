import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'project_management_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});