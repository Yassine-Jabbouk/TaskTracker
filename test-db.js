const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5433,
  user: 'tasktracker',
  password: 'tasktracker',
  database: 'tasktracker',
});

client.connect()
  .then(() => client.query('SELECT 1'))
  .then(res => console.log('SUCCESS:', res.rows))
  .catch(err => console.error('FAILED:', err))
  .finally(() => client.end());