const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const dbPath = path.resolve(__dirname, '..', 'database.sqlite');

// Inicializa o banco e cria a tabela se não existir
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Could not connect to database', err);
  } else {
    console.log('Connected to SQLite database at', dbPath);
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT,
      telefone TEXT NOT NULL
    )
  `);
});

function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

function allAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

function getAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

module.exports = {
  getAll: () => allAsync('SELECT * FROM contacts ORDER BY id DESC'),

  getById: (id) => getAsync('SELECT * FROM contacts WHERE id = ?', [id]),

  create: async ({ nome, email, telefone }) => {
    // Validação de dados
    if (!nome || typeof nome !== 'string' || nome.trim().length === 0) {
      throw { type: 'validation', message: 'Nome inválido' };
    }
    if (!telefone || typeof telefone !== 'string' || !/^\d{8,15}$/.test(telefone)) {
      throw { type: 'validation', message: 'Telefone inválido (deve conter entre 8 e 15 dígitos)' };
    }
    if (email && typeof email === 'string') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw { type: 'validation', message: 'Email inválido' };
      }
    }

    const result = await runAsync(
      'INSERT INTO contacts (nome, email, telefone) VALUES (?, ?, ?)',
      [nome.trim(), email ? email.trim() : null, telefone]
    );
    const id = result.lastID;
    return { id, nome: nome.trim(), email: email ? email.trim() : null, telefone };
  },

  update: async (id, { nome, email, telefone }) => {
    const existing = await getAsync('SELECT * FROM contacts WHERE id = ?', [id]);
    if (!existing) return null;
    
    let updatedNome = nome !== undefined ? nome : existing.nome;
    let updatedEmail = email !== undefined ? email : existing.email;
    let updatedTelefone = telefone !== undefined ? telefone : existing.telefone;

    // Validações
    if (typeof updatedNome === 'string' && updatedNome.trim().length === 0) {
      throw { type: 'validation', message: 'Nome inválido' };
    }
    if (typeof updatedTelefone === 'string' && !/^\d{8,15}$/.test(updatedTelefone)) {
      throw { type: 'validation', message: 'Telefone inválido (deve conter entre 8 e 15 dígitos)' };
    }
    if (updatedEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(updatedEmail)) {
        throw { type: 'validation', message: 'Email inválido' };
      }
    }

    await runAsync(
      'UPDATE contacts SET nome = ?, email = ?, telefone = ? WHERE id = ?',
      [updatedNome, updatedEmail, updatedTelefone, id]
    );
    return { id, nome: updatedNome, email: updatedEmail, telefone: updatedTelefone };
  },

  remove: async (id) => {
    const existing = await getAsync('SELECT * FROM contacts WHERE id = ?', [id]);
    if (!existing) return false;
    await runAsync('DELETE FROM contacts WHERE id = ?', [id]);
    return true;
  },
};
