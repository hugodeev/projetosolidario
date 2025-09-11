

// server.js
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;

// Middlewares
app.use(cors()); 
app.use(express.json());
app.use(express.static(path.join(__dirname, 'src')));

// Dados de autenticação (em produção, use variáveis de ambiente!)
const ADMIN_EMAIL = "admin@ifpb.edu.br";
const ADMIN_SENHA = "123456";

// Middleware de autenticação
function autenticar(req, res, next) {
  const token = req.headers.authorization;
  
  if (token === `Bearer ${ADMIN_SENHA}`) {
    next(); // Usuário autenticado
  } else {
    res.status(401).json({ error: 'Não autorizado' });
  }
}

// Utils
function lerArquivo(nome) {
  const caminho = path.join(__dirname, 'data', nome + '.json');
  // Criar diretório se não existir
  if (!fs.existsSync(path.dirname(caminho))) {
    fs.mkdirSync(path.dirname(caminho), { recursive: true });
  }
  // Criar arquivo se não existir
  if (!fs.existsSync(caminho)) {
    escreverArquivo(nome, []);
    return [];
  }
  const conteudo = fs.readFileSync(caminho, 'utf-8');
  return JSON.parse(conteudo);
}

function escreverArquivo(nome, dados) {
  const caminho = path.join(__dirname, 'data', nome + '.json');
  // Criar diretório se não existir
  if (!fs.existsSync(path.dirname(caminho))) {
    fs.mkdirSync(path.dirname(caminho), { recursive: true });
  }
  fs.writeFileSync(caminho, JSON.stringify(dados, null, 2), 'utf-8');
}

// Rota de Login
app.post('/api/login', (req, res) => {
  const { email, senha } = req.body;
  
  if (email === ADMIN_EMAIL && senha === ADMIN_SENHA) {
    res.json({ 
      autenticado: true,
      token: ADMIN_SENHA // Em produção, use JWT!
    });
  } else {
    res.status(401).json({ 
      autenticado: false,
      error: 'Credenciais inválidas'
    });
  }
});

// Rotas Pix (protegidas)
app.get('/api/pix', (req, res) => {
  const pix = lerArquivo('pix')[0] || { chave: '', qr: '' };
  res.json(pix);
});

app.post('/api/pix', autenticar, (req, res) => {
  const pix = req.body;
  escreverArquivo('pix', [pix]);
  res.json({ ok: true });
});

// Rotas Locais (GET público, outros protegidos)
app.get('/api/locais', (req, res) => res.json(lerArquivo('locais')));

app.post('/api/locais', autenticar, (req, res) => {
  const locais = lerArquivo('locais');
  locais.push(req.body);
  escreverArquivo('locais', locais);
  res.json({ ok: true });
});

app.put('/api/locais/:index', autenticar, (req, res) => {
  const locais = lerArquivo('locais');
  const idx = parseInt(req.params.index);
  if (locais[idx]) {
    locais[idx] = req.body;
    escreverArquivo('locais', locais);
    res.json({ ok: true });
  } else {
    res.status(404).json({ error: 'Local não encontrado' });
  }
});

app.delete('/api/locais/:index', autenticar, (req, res) => {
  const locais = lerArquivo('locais');
  const idx = parseInt(req.params.index);
  if (locais[idx]) {
    locais.splice(idx, 1);
    escreverArquivo('locais', locais);
    res.json({ ok: true });
  } else {
    res.status(404).json({ error: 'Local não encontrado' });
  }
});

// Rotas Slides (GET público, outros protegidos)
app.get('/api/slides', (req, res) => res.json(lerArquivo('slides')));

app.post('/api/slides', autenticar, (req, res) => {
  const slides = lerArquivo('slides');
  slides.push(req.body);
  escreverArquivo('slides', slides);
  res.json({ ok: true });
});

app.delete('/api/slides/:index', autenticar, (req, res) => {
  const slides = lerArquivo('slides');
  const idx = parseInt(req.params.index);
  if (slides[idx]) {
    slides.splice(idx, 1);
    escreverArquivo('slides', slides);
    res.json({ ok: true });
  } else {
    res.status(404).json({ error: 'Slide não encontrado' });
  }
});

// Rotas Depoimentos (GET público, outros protegidos)
app.get('/api/depoimentos', (req, res) => res.json(lerArquivo('depoimentos')));

app.post('/api/depoimentos', (req, res) => {
  const deps = lerArquivo('depoimentos');
  deps.push(req.body);
  escreverArquivo('depoimentos', deps);
  res.json({ ok: true });
});

app.delete('/api/depoimentos/:index', autenticar, (req, res) => {
  const deps = lerArquivo('depoimentos');
  const idx = parseInt(req.params.index);
  if (deps[idx]) {
    deps.splice(idx, 1);
    escreverArquivo('depoimentos', deps);
    res.json({ ok: true });
  } else {
    res.status(404).json({ error: 'Depoimento não encontrado' });
  }
});

// Start
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  // Criar diretório de dados se não existir
  if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
  }
});