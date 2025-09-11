// ================= Header animado =================
const titulo = document.querySelector('header h1');
const texto = titulo.textContent;
titulo.textContent = '';
let index = 0, apagando = false;

function digitar() {
  if (!apagando) {
    titulo.textContent = texto.substring(0, index + 1);
    index++;
    if (index === texto.length) {
      apagando = true;
      setTimeout(digitar, 1500);
      return;
    }
  } else {
    titulo.textContent = texto.substring(0, index - 1);
    index--;
    if (index === 0) apagando = false;
  }
  setTimeout(digitar, 120);
}

// ================= Variáveis =================
let adminLogado = false;
let slideIndex = 0;
let userId = localStorage.getItem('userId');
if (!userId) {
  userId = 'user_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
  localStorage.setItem('userId', userId);
}

// ================= Menu =================
function toggleMenu() {
  const menu = document.getElementById("menu");
  const overlay = document.getElementById("overlay");
  const menuToggle = document.getElementById("menu-toggle");
  
  if (!menu || !overlay || !menuToggle) return;
  
  menu.classList.toggle("show");
  overlay.classList.toggle("show");
  menuToggle.textContent = menu.classList.contains("show") ? "✖" : "☰";
}

// ================= Navegação =================
function mostrarPagina(pagina) {
  const landingPage = document.getElementById("landing-page");
  const adminScreen = document.getElementById("admin-screen");
  const adminLogin = document.getElementById("admin-login");
  const adminPanel = document.getElementById("admin-panel");
  
  if (!landingPage || !adminScreen || !adminLogin || !adminPanel) return;
  
  landingPage.style.display = pagina === 'admin' ? 'none' : 'block';
  adminScreen.style.display = pagina === 'admin' ? 'block' : 'none';
  
  if (pagina === 'admin') {
    adminLogin.style.display = "block";
    adminPanel.style.display = "none";
  }
}

function rolarPara(id) {
  mostrarPagina('landing');
  setTimeout(() => {
    const elemento = document.getElementById(id);
    if (elemento) {
      elemento.scrollIntoView({ behavior: 'smooth' });
    }
  }, 100);
}

// ================= Função para obter cabeçalho de autenticação =================
function getAuthHeader() {
  const token = localStorage.getItem('adminToken');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

// ================= Login =================
async function login() {
  const email = document.getElementById("email");
  const senha = document.getElementById("password");
  const erro = document.getElementById("login-error");
  
  if (!email || !senha || !erro) return;
  
  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, senha: senha.value })
    });
    
    const result = await response.json();
    
    if (result.autenticado) {
      localStorage.setItem('adminToken', result.token);
      adminLogado = true;
      document.getElementById("admin-login").style.display = "none";
      document.getElementById("admin-panel").style.display = "block";
      carregarLocaisAdmin();
      carregarSlidesAdmin();
      carregarPixAdmin();
    } else {
      erro.style.display = "block";
    }
  } catch (error) {
    console.error("Erro no login:", error);
    if (erro) erro.style.display = "block";
  }
}

function logout() {
  adminLogado = false;
  localStorage.removeItem('adminToken');
  mostrarPagina('landing');
  
  const email = document.getElementById("email");
  const password = document.getElementById("password");
  const loginError = document.getElementById("login-error");
  
  if (email) email.value = '';
  if (password) password.value = '';
  if (loginError) loginError.style.display = "none";
}

// ================= Pix =================
async function carregarPixAdmin() {
  try {
    const res = await fetch('/api/pix');
    if (!res.ok) throw new Error('Erro API');
    
    const pix = await res.json();
    const novaPix = document.getElementById("novaPix");
    const adminQr = document.getElementById("admin-qr");
    const chaveAdmin = document.getElementById("chave-admin");
    
    if (novaPix) novaPix.value = pix.chave;
    if (adminQr) adminQr.src = pix.qr;
    if (chaveAdmin) chaveAdmin.textContent = "Chave Pix: " + pix.chave;
    
    atualizarPixPublico(pix);
  } catch (error) {
    console.error("Erro ao carregar Pix:", error);
  }
}

async function atualizarPix() {
  const novaPix = document.getElementById("novaPix");
  const adminQr = document.getElementById("admin-qr");
  
  if (!novaPix || !adminQr) return;
  
  const chave = novaPix.value.trim();
  if (!chave) return;
  
  try {
    const pix = { chave, qr: adminQr.src };
    const headers = {
      'Content-Type': 'application/json',
      ...getAuthHeader()
    };
    
    const response = await fetch('/api/pix', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(pix)
    });
    
    if (response.ok) {
      feedbackMensagem("feedback-pix");
      atualizarPixPublico(pix);
    } else {
      throw new Error('Erro ao atualizar Pix');
    }
  } catch (error) {
    console.error("Erro ao atualizar Pix:", error);
    alert("Erro ao atualizar Pix. Tente novamente.");
  }
}

function atualizarPixPublico(pix) {
  const publicChave = document.getElementById("public-chave");
  const publicQr = document.getElementById("public-qr");
  
  if (publicChave) publicChave.textContent = pix.chave;
  if (publicQr) {
    const img = publicQr.querySelector("img");
    if (img) img.src = pix.qr;
  }
}

function subirImagemQR() {
  const uploadQR = document.getElementById('uploadQR');
  const adminQr = document.getElementById("admin-qr");
  const publicQr = document.getElementById("public-qr");
  
  if (!uploadQR || !adminQr) return;
  
  const file = uploadQR.files[0];
  if (!file) return;
  
  if (!file.type.startsWith('image/')) {
    alert('Por favor, selecione um arquivo de imagem.');
    return;
  }
  
  const reader = new FileReader();
  reader.onload = function (e) {
    adminQr.src = e.target.result;
    
    if (publicQr) {
      const img = publicQr.querySelector("img");
      if (img) img.src = e.target.result;
    }
    
    feedbackMensagem("feedback-pix");
  };
  reader.readAsDataURL(file);
}

// ================= Locais =================
async function carregarLocaisPublicos() {
  try {
    const res = await fetch('/api/locais');
    if (!res.ok) throw new Error('Erro API');
    
    const locais = await res.json();
    const container = document.getElementById("locais-publicos");
    
    if (!container) return;
    
    container.innerHTML = '';
    
    if (locais.length === 0) {
      container.innerHTML = '<p>Nenhum local de entrega cadastrado ainda.</p>';
      return;
    }
    
    locais.forEach(local => {
      const div = document.createElement("div");
      div.classList.add("local");
      div.innerHTML = `<h3>${local.nome}</h3><p><strong>Endereço:</strong> ${local.endereco}</p><p><strong>Horário:</strong> ${local.horario}</p>`;
      container.appendChild(div);
    });
  } catch (error) {
    console.error("Erro ao carregar locais:", error);
  }
}

async function adicionarLocal() {
  const nomeLocal = document.getElementById("nomeLocal");
  const enderecoLocal = document.getElementById("enderecoLocal");
  const horarioLocal = document.getElementById("horarioLocal");
  
  if (!nomeLocal || !enderecoLocal || !horarioLocal) return;
  
  const nome = nomeLocal.value.trim();
  const endereco = enderecoLocal.value.trim();
  const horario = horarioLocal.value.trim();
  
  if (!nome || !endereco || !horario) {
    alert("Por favor, preencha todos os campos.");
    return;
  }
  
  try {
    const headers = {
      'Content-Type': 'application/json',
      ...getAuthHeader()
    };
    
    const response = await fetch('/api/locais', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({ nome, endereco, horario })
    });
    
    if (response.ok) {
      feedbackMensagem("feedback-local");
      nomeLocal.value = '';
      enderecoLocal.value = '';
      horarioLocal.value = '';
      
      carregarLocaisAdmin();
      carregarLocaisPublicos();
    } else {
      throw new Error('Erro ao adicionar local');
    }
  } catch (error) {
    console.error("Erro ao adicionar local:", error);
    alert("Erro ao adicionar local. Tente novamente.");
  }
}

async function carregarLocaisAdmin() {
  try {
    const res = await fetch('/api/locais');
    if (!res.ok) throw new Error('Erro API');
    
    const locais = await res.json();
    const container = document.getElementById("editarLocais");
    
    if (!container) return;
    
    container.innerHTML = '<h3>Gerenciar Locais</h3>';
    
    if (locais.length === 0) {
      container.innerHTML += '<p>Nenhum local cadastrado.</p>';
      return;
    }
    
    locais.forEach((local, i) => {
      const div = document.createElement("div");
      div.classList.add("local");
      div.innerHTML = `
        <p><strong>Nome:</strong> ${local.nome}</p>
        <p><strong>Endereço:</strong> ${local.endereco}</p>
        <p><strong>Horário:</strong> ${local.horario}</p>
        <button class="btn" onclick="editarLocal(${i})">Editar</button>
        <button class="btn logout" onclick="removerLocal(${i})">Excluir</button>`;
      container.appendChild(div);
    });
  } catch (error) {
    console.error("Erro ao carregar locais (admin):", error);
  }
}

async function removerLocal(index) {
  if (!confirm("Deseja mesmo excluir este local?")) return;
  
  try {
    const headers = {
      ...getAuthHeader()
    };
    
    const response = await fetch(`/api/locais/${index}`, { 
      method: 'DELETE',
      headers: headers
    });
    
    if (response.ok) {
      carregarLocaisAdmin();
      carregarLocaisPublicos();
    } else {
      throw new Error('Erro ao remover local');
    }
  } catch (error) {
    console.error("Erro ao remover local:", error);
    alert("Erro ao remover local. Tente novamente.");
  }
}

async function editarLocal(index) {
  try {
    const res = await fetch('/api/locais');
    if (!res.ok) throw new Error('Erro API');
    
    const locais = await res.json();
    const local = locais[index];
    
    const novoNome = prompt("Editar Nome:", local.nome);
    if (novoNome === null) return;
    
    const novoEnd = prompt("Editar Endereço:", local.endereco);
    if (novoEnd === null) return;
    
    const novoHor = prompt("Editar Horário:", local.horario);
    if (novoHor === null) return;
    
    if (novoNome && novoEnd && novoHor) {
      const headers = {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      };
      
      const response = await fetch(`/api/locais/${index}`, {
        method: 'PUT',
        headers: headers,
        body: JSON.stringify({ nome: novoNome, endereco: novoEnd, horario: novoHor })
      });
      
      if (response.ok) {
        carregarLocaisAdmin();
        carregarLocaisPublicos();
      } else {
        throw new Error('Erro ao editar local');
      }
    }
  } catch (error) {
    console.error("Erro ao editar local:", error);
    alert("Erro ao editar local. Tente novamente.");
  }
}
// ================= Slides padrão (fallback) =================
const slidesPadrao = [
  { url: 'img/slide1.jpg', texto: 'Texto do Slide 1' },
  { url: 'img/slide2.jpg', texto: 'Texto do Slide 2' },
  { url: 'img/slide3.jpg', texto: 'Texto do Slide 3' },
  { url: 'img/slide4.jpg', texto: 'Texto do Slide 4' },
  { url: 'img/slide5.jpg', texto: 'Texto do Slide 5' }
];

async function carregarSlidesLanding() {
  const carousel = document.getElementById("carousel");
  if (!carousel) return;

  try {
    const res = await fetch('/api/slides');
    let slides = [];
    if (res.ok) {
      slides = await res.json();
    }

    // Se não houver slides cadastrados, usar slides padrão
    if (!slides || slides.length === 0) {
      slides = slidesPadrao;
    }

    carousel.innerHTML = '';
    slides.forEach(slide => {
      const div = document.createElement('div');
      div.classList.add('slide');
      div.innerHTML = `<img src="${slide.url}" alt="${slide.texto}"><p>${slide.texto}</p>`;
      carousel.appendChild(div);
    });

    criarIndicadores();
    slideIndex = 0; // Resetar índice do carrossel
    moverSlide(0);   // Mostrar primeiro slide
  } catch (error) {
    console.error("Erro ao carregar slides:", error);
  }
}

async function adicionarSlide() {
  const novaImagemSlide = document.getElementById("novaImagemSlide");
  const novoTextoSlide = document.getElementById("novoTextoSlide");
  
  if (!novaImagemSlide) return;
  
  const file = novaImagemSlide.files[0];
  const texto = novoTextoSlide ? novoTextoSlide.value.trim() : '';
  
  if (!file) {
    alert("Por favor, selecione uma imagem.");
    return;
  }
  
  if (!file.type.startsWith('image/')) {
    alert('Por favor, selecione um arquivo de imagem.' );
    return;
  }
  
  const reader = new FileReader();
  reader.onload = async function (e) {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      };
      
      const response = await fetch('/api/slides', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ url: e.target.result, texto })
      });
      
      if (response.ok) {
        feedbackMensagem("feedback-slide");
        novaImagemSlide.value = '';
        if (novoTextoSlide) novoTextoSlide.value = '';
        
        carregarSlidesLanding();
        carregarSlidesAdmin();
      } else {
        throw new Error('Erro ao adicionar slide');
      }
    } catch (error) {
      console.error("Erro ao adicionar slide:", error);
      alert("Erro ao adicionar slide. Tente novamente.");
    }
  };
  reader.readAsDataURL(file);
}

async function carregarSlidesAdmin() {
  try {
    const res = await fetch('/api/slides');
    if (!res.ok) throw new Error('Erro API');
    
    const slides = await res.json();
    const container = document.getElementById("editarSlides");
    
    if (!container) return;
    
    container.innerHTML = '<h3>Gerenciar Slides</h3>';
    
    if (slides.length === 0) {
      container.innerHTML += '<p>Nenhum slide cadastrado.</p>';
      return;
    }
    
    slides.forEach((slide, i) => {
      const div = document.createElement("div");
      div.classList.add("slide-admin-box");
      div.innerHTML = `<img src="${slide.url}" alt="Slide ${i+1}" style="max-width:100px"><p>${slide.texto || '(Sem texto)'}</p>
        <button class="btn logout" onclick="removerSlide(${i})">Excluir</button>`;
      container.appendChild(div);
    });
  } catch (error) {
    console.error("Erro ao carregar slides (admin):", error);
  }
}

async function removerSlide(index) {
  if (!confirm("Deseja mesmo excluir este slide?")) return;
  
  try {
    const headers = {
      ...getAuthHeader()
    };
    
    const response = await fetch(`/api/slides/${index}`, { 
      method: 'DELETE',
      headers: headers
    });
    
    if (response.ok) {
      carregarSlidesLanding();
      carregarSlidesAdmin();
    } else {
      throw new Error('Erro ao remover slide');
    }
  } catch (error) {
    console.error("Erro ao remover slide:", error);
    alert("Erro ao remover slide. Tente novamente.");
  }
}

// ================= Carrossel =================
function moverSlide(direcao) {
  const carousel = document.getElementById("carousel");
  if (!carousel) return;
  
  const total = carousel.children.length;
  if (total === 0) return;
  
  slideIndex = (slideIndex + direcao + total) % total;
  carousel.style.transform = `translateX(-${slideIndex * 100}%)`;
  atualizarIndicadores();
}

function criarIndicadores() {
  const indicadores = document.getElementById("carousel-indicators");
  const carousel = document.getElementById("carousel");
  
  if (!indicadores || !carousel) return;
  
  const total = carousel.children.length;
  indicadores.innerHTML = '';
  
  for (let i = 0; i < total; i++) {
    const span = document.createElement("span");
    span.onclick = () => { slideIndex = i; moverSlide(0); };
    indicadores.appendChild(span);
  }
  
  atualizarIndicadores();
}

function atualizarIndicadores() {
  const indicadores = document.getElementById("carousel-indicators");
  if (!indicadores) return;
  
  const spans = indicadores.children;
  for (let i = 0; i < spans.length; i++) {
    spans[i].classList.toggle("active", i === slideIndex);
  }
}

// ================= Depoimentos =================
async function carregarDepoimentos() {
  try {
    const res = await fetch('/api/depoimentos');
    if (!res.ok) throw new Error('Erro API');
    
    const depoimentos = await res.json();
    const container = document.getElementById("depoimentos-list");
    
    if (!container) {
      console.error("Elemento depoimentos-list não encontrado!");
      return;
    }
    
    container.innerHTML = '';
    
    if (depoimentos.length === 0) {
      container.innerHTML = '<p>Nenhum depoimento ainda. Seja o primeiro a compartilhar!</p>';
      return;
    }
    
    depoimentos.forEach((dep, i) => {
      const div = document.createElement("div");
      div.classList.add("depoimento-box");
      div.innerHTML = `<p>"${dep.texto}"</p>`;
      
      if (dep.dono === userId || adminLogado) {
        const btn = document.createElement("button");
        btn.className = "btn logout";
        btn.textContent = "Excluir";
        btn.onclick = () => removerDepoimento(i);
        div.appendChild(btn);
      }
      
      container.appendChild(div);
    });
  } catch (error) {
    console.error("Erro ao carregar depoimentos:", error);
    const container = document.getElementById("depoimentos-list");
    if (container) {
      container.innerHTML = '<p>Erro ao carregar depoimentos. Tente recarregar a página.</p>';
    }
  }
}

async function adicionarDepoimento() {
  const textarea = document.getElementById("novaDepoimento");
  if (!textarea) {
    alert("Elemento de depoimento não encontrado!");
    return;
  }
  
  const texto = textarea.value.trim();
  
  if (!texto) {
    alert("Por favor, escreva um depoimento.");
    return;
  }
  
  try {
    const response = await fetch('/api/depoimentos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto, dono: userId })
    });
    
    if (!response.ok) throw new Error('Erro ao adicionar depoimento');
    
    textarea.value = '';
    await carregarDepoimentos();
  } catch (error) {
    console.error("Erro ao adicionar depoimento:", error);
    alert("Erro ao adicionar depoimento. Tente novamente.");
  }
}

async function removerDepoimento(index) {
  if (!confirm("Deseja mesmo excluir este depoimento?")) return;
  
  try {
    const headers = {
      ...getAuthHeader()
    };
    
    const response = await fetch(`/api/depoimentos/${index}`, { 
      method: 'DELETE',
      headers: headers
    });
    
    if (!response.ok) throw new Error('Erro ao remover depoimento');
    
    await carregarDepoimentos();
  } catch (error) {
    console.error("Erro ao remover depoimento:", error);
    alert("Erro ao remover depoimento. Tente novamente.");
  }
}

// ================= Feedback =================
function feedbackMensagem(id) {
  const el = document.getElementById(id);
  if (el) {
    el.style.display = 'block';
    setTimeout(() => { el.style.display = 'none'; }, 2000);
  }
}

// ================= Inicialização =================
async function inicializarPagina() {
  try {
    await Promise.allSettled([
      carregarPixAdmin().catch(e => console.error("Erro ao carregar Pix:", e)),
      carregarLocaisPublicos().catch(e => console.error("Erro ao carregar locais:", e)),
      carregarSlidesLanding().catch(e => console.error("Erro ao carregar slides:", e)),
      carregarDepoimentos().catch(e => console.error("Erro ao carregar depoimentos:", e))
    ]);

    // Iniciar carrossel automático
    const carousel = document.getElementById("carousel");
    if (carousel && carousel.children.length > 0) {
      setInterval(() => moverSlide(1), 5000); // 5 segundos
    }
  } catch (error) {
    console.error("Erro na inicialização:", error);
  }
}


// Inicializar quando o DOM estiver pronto
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicializarPagina);
} else {
  inicializarPagina();
}

// Adicionar event listeners quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', function() {
  // Header animado
  if (titulo) {
    digitar();
  }

function toggleMenu() {
  const menu = document.getElementById("menu");
  const overlay = document.getElementById("overlay");
  const menuToggle = document.getElementById("menu-toggle");
  
  if (!menu || !overlay || !menuToggle) return;
  
  const aberto = menu.classList.toggle("show");
  overlay.classList.toggle("show", aberto);
  menuToggle.textContent = aberto ? "✖" : "☰"; // X quando aberto, hamburguer quando fechado
}


  // Menu links
  const menuLinks = document.querySelectorAll("#menu a");
  menuLinks.forEach(link => {
    link.addEventListener("click", () => {
      const menu = document.getElementById("menu");
      if (menu && menu.classList.contains("show")) {
        toggleMenu();
      }
    });
  });
});