// ----------------------------
// NIBUS - servidor backend
// ----------------------------
const bcrypt = require("bcrypt");
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
const path = require("path");

app.use(express.static(path.join(__dirname, "NIBUS")));

// Se o usuário acessar "/" diretamente, envia o index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "NIBUS", "index.html"));
});

 // serve index.html, css e js na mesma pasta

// ----------------------------
// BANCO DE DADOS
// ----------------------------
const db = new sqlite3.Database("./loja.db", (err) => {
  if (err) console.error("Erro ao conectar ao banco:", err);
  else console.log("✅ Banco conectado com sucesso!");
});

// Cria a tabela se não existir
db.run(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    senha TEXT NOT NULL,
    cep TEXT,
    endereco TEXT,
    numero TEXT
  )
`);

// ----------------------------
// ROTAS
// ----------------------------

// Cadastro
app.post("/api/cadastro", async (req, res) => {
  const { nome, email, senha, cep, endereco, numero } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({ erro: "Preencha todos os campos obrigatórios." });
  }

  try {
    // Gera o hash da senha (10 é o custo padrão)
    const senhaHash = await bcrypt.hash(senha, 10);

    const query = `INSERT INTO usuarios (nome, email, senha, cep, endereco, numero)
                   VALUES (?, ?, ?, ?, ?, ?)`;

    db.run(query, [nome, email, senhaHash, cep, endereco, numero], function (err) {
      if (err) {
        if (err.message.includes("UNIQUE")) {
          res.status(400).json({ erro: "Email já cadastrado." });
        } else {
          res.status(500).json({ erro: "Erro ao cadastrar usuário." });
        }
      } else {
        res.json({ sucesso: true, id: this.lastID });
      }
    });
  } catch (error) {
    res.status(500).json({ erro: "Erro ao criptografar a senha." });
  }
});


// Login
app.post("/api/login", (req, res) => {
  const { email, senha } = req.body;
  if (!email || !senha) return res.status(400).json({ erro: "Campos obrigatórios." });

  db.get("SELECT * FROM usuarios WHERE email = ?", [email], async (err, row) => {
    if (err) return res.status(500).json({ erro: "Erro no banco." });
    if (!row) return res.status(401).json({ erro: "Email ou senha incorretos." });

    // Compara senha informada com o hash salvo
    const senhaCorreta = await bcrypt.compare(senha, row.senha);
    if (!senhaCorreta) return res.status(401).json({ erro: "Email ou senha incorretos." });

    res.json({ sucesso: true, usuario: row });
  });
});


// ----------------------------
// INICIAR SERVIDOR
// ----------------------------
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
