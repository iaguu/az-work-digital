const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database
const db = new sqlite3.Database('./az_work.db');

// Create tables
db.serialize(() => {
  // Tabela de vagas
  db.run(`CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT NOT NULL,
    salary TEXT NOT NULL,
    salary_detail TEXT,
    benefits TEXT,
    requirements TEXT,
    description TEXT,
    category TEXT,
    posted TEXT,
    status TEXT DEFAULT 'active'
  )`);

  // Tabela de candidatos
  db.run(`CREATE TABLE IF NOT EXISTS candidates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL,
    birth_date TEXT NOT NULL,
    education TEXT NOT NULL,
    linkedin TEXT,
    expected_salary TEXT,
    has_experience BOOLEAN DEFAULT 0,
    experience TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Tabela de aplicações
  db.run(`CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id INTEGER NOT NULL,
    candidate_id INTEGER NOT NULL,
    status TEXT DEFAULT 'pending',
    protocol TEXT UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs (id),
    FOREIGN KEY (candidate_id) REFERENCES candidates (id)
  )`);

  // Tabela de KYC (dados sensíveis criptografados)
  db.run(`CREATE TABLE IF NOT EXISTS kyc_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    application_id INTEGER NOT NULL,
    card_last_four TEXT NOT NULL,
    card_holder_name TEXT NOT NULL,
    cpf_hash TEXT NOT NULL,
    expiry_month TEXT NOT NULL,
    expiry_year TEXT NOT NULL,
    validated BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES applications (id)
  )`);
});

// Rotas

// Listar vagas
app.get('/api/jobs', (req, res) => {
  db.all('SELECT * FROM jobs WHERE status = "active" ORDER BY posted DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Detalhe da vaga
app.get('/api/jobs/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM jobs WHERE id = ? AND status = "active"', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Vaga não encontrada' });
    }
    res.json(row);
  });
});

// Criar candidatura
app.post('/api/applications', async (req, res) => {
  const {
    jobId,
    fullName,
    email,
    phone,
    birthDate,
    education,
    linkedin,
    expectedSalary,
    hasExperience,
    experience
  } = req.body;

  try {
    // Verificar se vaga existe
    const job = await new Promise((resolve, reject) => {
      db.get('SELECT id FROM jobs WHERE id = ? AND status = "active"', [jobId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!job) {
      return res.status(404).json({ error: 'Vaga não encontrada' });
    }

    // Inserir ou atualizar candidato
    const candidateData = {
      full_name: fullName,
      email,
      phone,
      birth_date: birthDate,
      education,
      linkedin,
      expected_salary: expectedSalary,
      has_experience: hasExperience ? 1 : 0,
      experience
    };

    const candidate = await new Promise((resolve, reject) => {
      db.run(`
        INSERT OR REPLACE INTO candidates (full_name, email, phone, birth_date, education, linkedin, expected_salary, has_experience, experience)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        candidateData.full_name,
        candidateData.email,
        candidateData.phone,
        candidateData.birth_date,
        candidateData.education,
        candidateData.linkedin,
        candidateData.expected_salary,
        candidateData.has_experience,
        candidateData.experience
      ], function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID });
      });
    });

    // Criar aplicação
    const protocol = 'AZ' + Date.now().toString(36).toUpperCase();
    
    const application = await new Promise((resolve, reject) => {
      db.run(`
        INSERT INTO applications (job_id, candidate_id, protocol)
        VALUES (?, ?, ?)
      `, [jobId, candidate.id, protocol], function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, protocol });
      });
    });

    res.json({
      success: true,
      applicationId: application.id,
      protocol: application.protocol
    });

  } catch (error) {
    console.error('Erro ao criar aplicação:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Salvar dados KYC
app.post('/api/kyc', async (req, res) => {
  const {
    applicationId,
    cardNumber,
    cardHolderName,
    cpf,
    expiry
  } = req.body;

  try {
    // Extrair últimos 4 dígitos
    const lastFour = cardNumber.slice(-4);
    
    // Hash do CPF
    const cpfHash = await bcrypt.hash(cpf, 10);
    
    // Separar mês/ano
    const [expiryMonth, expiryYear] = expiry.split('/');

    // Salvar dados KYC
    await new Promise((resolve, reject) => {
      db.run(`
        INSERT INTO kyc_data (application_id, card_last_four, card_holder_name, cpf_hash, expiry_month, expiry_year, validated)
        VALUES (?, ?, ?, ?, ?, ?, 1)
      `, [applicationId, lastFour, cardHolderName, cpfHash, expiryMonth, expiryYear], function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      });
    });

    res.json({ success: true });

  } catch (error) {
    console.error('Erro ao salvar KYC:', error);
    res.status(500).json({ error: 'Erro ao processar validação' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 AZ Work Digital API rodando na porta ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});
