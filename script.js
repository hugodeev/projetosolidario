// ================= Código JavaScript =================

// Header animado
const titulo = document.querySelector('header h1');
const texto = titulo.textContent;
titulo.textContent = '';
let index = 0, apagando = false;
function digitar() {
  if(!apagando){
    titulo.textContent = texto.substring(0, index + 1);
    index++;
    if(index === texto.length){ apagando = true; setTimeout(digitar, 1500); return; }
  } else {
    titulo.textContent = texto.substring(0, index - 1);
    index--;
    if(index === 0) apagando = false;
  }
  setTimeout(digitar, 120);
}
window.addEventListener('load', digitar);

// Admin e locais
const adminEmail="admin@ifpb.edu.br", adminSenha="123456";
let locais=[], locaisPendentes=[], qrImagem=null, slideIndex=0, depoimentos=[], slides=[];
const menuToggle=document.getElementById("menu-toggle");
const menu=document.getElementById("menu");
const overlay=document.getElementById("overlay");

function toggleMenu(){ 
  menu.classList.toggle("show"); 
  overlay.classList.toggle("show"); 
  menuToggle.textContent = menu.classList.contains("show") ? "✖" : "☰"; 
}
overlay.addEventListener("click", ()=>toggleMenu());
menu.querySelectorAll("a").forEach(link=>link.addEventListener("click", ()=>{ 
  if(menu.classList.contains("show")) toggleMenu(); 
}));

// Carrossel
function moverSlide(direcao){
  const carousel=document.getElementById("carousel");
  const totalSlides=carousel.children.length;
  slideIndex=(slideIndex+direcao+totalSlides)%totalSlides;
  carousel.style.transform=`translateX(-${slideIndex*100}%)`;
  atualizarIndicadores();
}
function criarIndicadores(){
  const container=document.getElementById("carousel-indicators");
  const total=document.getElementById("carousel").children.length;
  container.innerHTML="";
  for(let i=0;i<total;i++){
    const span=document.createElement("span");
    span.addEventListener("click",()=>{ slideIndex=i; moverSlide(0); });
    container.appendChild(span);
  }
}
function atualizarIndicadores(){
  const spans=document.getElementById("carousel-indicators").children;
  for(let i=0;i<spans.length;i++) spans[i].classList.toggle("active",i===slideIndex);
}

// Onload
window.onload=()=>{
  // Carrega locais
  const dadosLocais=localStorage.getItem('locais'); 
  if(dadosLocais) locais=JSON.parse(dadosLocais);

  // Carrega Pix
  const pix=localStorage.getItem('pix') || "chave@pix.com.br";
  const qrSalvo=localStorage.getItem('qrImagem'); 
  if(qrSalvo){ 
      qrImagem=qrSalvo; 
      atualizarQRImagem(qrImagem); 
  }
  // Sempre atualiza a chave Pix na tela
  atualizarPixComValor(pix);
  const inputPix=document.getElementById("novaPix"); if(inputPix) inputPix.value=pix;

  // Carrega locais e depoimentos
  renderLocaisPublicos(); 
  renderDepoimentos();

  // Carrossel
  criarIndicadores();
  setInterval(()=>{ moverSlide(1); },3000);

  // Carrega slides do admin
  const dadosSlides = localStorage.getItem('slides');
  if(dadosSlides) slides = JSON.parse(dadosSlides);
  renderSlidesAdmin();
};

// Páginas
function mostrarPagina(pagina){
  document.getElementById("landing-page").style.display=pagina==='admin'?'none':'block';
  document.getElementById("admin-screen").style.display=pagina==='admin'?'block':'none';
  if(pagina==='admin'){ 
    document.getElementById("admin-login").style.display="block"; 
    document.getElementById("admin-panel").style.display="none"; 
  }
}
function rolarPara(id){ 
  mostrarPagina('landing'); 
  setTimeout(()=>{ document.getElementById(id).scrollIntoView({behavior:'smooth'}); },100); 
}

// Login
let adminLogado = false;
function login(){
  const email=document.getElementById("email").value;
  const senha=document.getElementById("password").value;
  const error=document.getElementById("login-error");
  if(email===adminEmail && senha===adminSenha){ 
    document.getElementById("admin-login").style.display="none"; 
    document.getElementById("admin-panel").style.display="block"; 
    adminLogado = true;
    renderLocaisEditor(); 
    renderDepoimentos(); 
    renderSlidesAdmin();
  } else error.style.display="block";
}
function logout(){ 
  mostrarPagina('landing'); 
  document.getElementById("email").value=""; 
  document.getElementById("password").value=""; 
  document.getElementById("login-error").style.display="none"; 
  adminLogado = false; 
  renderDepoimentos(); 
}

// PIX
function atualizarPix(){
  const nova=document.getElementById("novaPix").value.trim(); 
  if(!nova) return;
  localStorage.setItem('pix', nova);
  atualizarPixComValor(nova);
  document.getElementById("novaPix").value="";
  feedbackMensagem("feedback-pix");
}

function atualizarPixComValor(nova){
  document.getElementById("public-chave").textContent = nova;
  document.getElementById("chave-admin").textContent = "Chave Pix: "+nova;
}

function subirImagemQR(){
  const file=document.getElementById('uploadQR').files[0]; 
  if(!file) return;
  const reader=new FileReader(); 
  reader.onload=function(e){ 
    qrImagem=e.target.result; 
    localStorage.setItem('qrImagem',qrImagem); 
    document.getElementById("admin-qr").src = qrImagem;
    document.getElementById("public-qr").querySelector("img").src = qrImagem;
    feedbackMensagem("feedback-pix"); 
  };
  reader.readAsDataURL(file);
}

function atualizarQRImagem(src){ 
  document.getElementById("admin-qr").src=src; 
  document.getElementById("chave-admin").textContent="QR Code enviado"; 
  document.getElementById("public-qr").querySelector("img").src=src; 
}

// Enviar tudo para a landing page
function enviarParaLanding(){
  if(locaisPendentes.length>0){ 
    locais=locais.concat(locaisPendentes); 
    locaisPendentes=[]; 
    renderLocaisEditor(); 
    renderLocaisPublicos(); 
    localStorage.setItem('locais',JSON.stringify(locais)); 
  }

  // Atualiza QR se houver
  if(qrImagem){
    document.getElementById("admin-qr").src = qrImagem;
    document.getElementById("public-qr").querySelector("img").src = qrImagem;
  }

  // Atualiza Pix se houver
  const pixAtual = localStorage.getItem('pix');
  if(pixAtual){
    atualizarPixComValor(pixAtual);
  }

  // Atualiza slides no landing page
  renderSlidesLanding();

  alert("Locais, QR Code e chave Pix enviados para a landing page!");
}

// LOCAIS
function adicionarLocal(){
  const nome=document.getElementById("nomeLocal").value.trim();
  const endereco=document.getElementById("enderecoLocal").value.trim();
  const horario=document.getElementById("horarioLocal").value.trim();
  if(!nome||!endereco||!horario) return;
  locaisPendentes.push({nome,endereco,horario}); renderLocaisEditor(); 
  document.getElementById("nomeLocal").value=""; 
  document.getElementById("enderecoLocal").value=""; 
  document.getElementById("horarioLocal").value="";
  feedbackMensagem("feedback-local");
}
function removerPendente(index){ locaisPendentes.splice(index,1); renderLocaisEditor(); }
function removerEnviado(index){ 
  if(confirm(`Deseja excluir "${locais[index].nome}"?`)){ 
    locais.splice(index,1); 
    localStorage.setItem('locais',JSON.stringify(locais)); 
    renderLocaisPublicos(); renderLocaisEditor(); 
  } 
}
function editarLocal(index){ 
  const l=locais[index]; 
  const novoNome=prompt("Editar Nome:",l.nome); 
  const novoEnd=prompt("Editar Endereço:",l.endereco);
  const novoHor=prompt("Editar Horário:",l.horario);
  if(novoNome && novoEnd && novoHor){ 
    locais[index]={nome:novoNome,endereco:novoEnd,horario:novoHor}; 
    localStorage.setItem('locais',JSON.stringify(locais)); 
    renderLocaisPublicos(); 
    renderLocaisEditor(); 
  }
}
function renderLocaisPublicos(){
  const container=document.getElementById("locais-publicos"); container.innerHTML="";
  locais.forEach((local,index)=>{
    const div=document.createElement("div"); div.classList.add("local");
    div.innerHTML=`<h3>${local.nome}</h3><p><strong>Endereço:</strong> ${local.endereco}</p><p><strong>Horário:</strong> ${local.horario}</p>`;
    container.appendChild(div);
  });
}
function renderLocaisEditor(){
  const container=document.getElementById("editarLocais"); container.innerHTML="";
  if(locaisPendentes.length>0){ 
    const pendentesTitle=document.createElement("h4"); pendentesTitle.textContent="Locais Pendentes"; container.appendChild(pendentesTitle);
    locaisPendentes.forEach((local,index)=>{ 
      const div=document.createElement("div"); div.classList.add("local");
      div.innerHTML=`<p><strong>Nome:</strong> ${local.nome}</p><p><strong>Endereço:</strong> ${local.endereco}</p><p><strong>Horário:</strong> ${local.horario}</p>
      <button class="btn logout" onclick="removerPendente(${index})">Excluir</button>`; container.appendChild(div);
    });
  }
  if(locais.length>0){ 
    const enviadosTitle=document.createElement("h4"); enviadosTitle.textContent="Locais Enviados"; container.appendChild(enviadosTitle);
    locais.forEach((local,index)=>{ 
      const div=document.createElement("div"); div.classList.add("local");
      div.innerHTML=`<p><strong>Nome:</strong> ${local.nome}</p><p><strong>Endereço:</strong> ${local.endereco}</p><p><strong>Horário:</strong> ${local.horario}</p>
      <button class="btn" onclick="editarLocal(${index})">Editar</button>
      <button class="btn logout" onclick="removerEnviado(${index})">Excluir</button>`; container.appendChild(div);
    });
  }
}

// Feedback
function feedbackMensagem(id){ 
  const el=document.getElementById(id); 
  el.style.display="block"; 
  setTimeout(()=>{ el.style.display="none"; },2000); 
}

// =================== Depoimentos ===================
let userId = localStorage.getItem('userId');
if (!userId) {
  userId = 'user_' + Date.now() + '_' + Math.floor(Math.random()*1000);
  localStorage.setItem('userId', userId);
}

depoimentos = JSON.parse(localStorage.getItem('depoimentos') || '[]');

function adicionarDepoimento(){
  const txt = document.getElementById('novaDepoimento').value.trim();
  if(!txt) return;
  depoimentos.push({ texto: txt, dono: userId });
  localStorage.setItem('depoimentos', JSON.stringify(depoimentos));
  renderDepoimentos();
  document.getElementById('novaDepoimento').value = '';
}

function removerDepoimento(index){
  if(depoimentos[index].dono === userId || adminLogado){
    depoimentos.splice(index,1);
    localStorage.setItem('depoimentos', JSON.stringify(depoimentos));
    renderDepoimentos();
  } else {
    alert("Você só pode apagar seus próprios depoimentos!");
  }
}

function renderDepoimentos(){
  const container = document.getElementById('depoimentos-list');
  container.innerHTML = '';

  depoimentos.forEach((d,i)=>{
    const div = document.createElement('div');
    div.classList.add('depoimento-box');
    div.innerHTML = `<p>"${d.texto}"</p>`;

    if(d.dono === userId || adminLogado){
      const btn = document.createElement('button');
      btn.textContent = 'Excluir';
      btn.classList.add('btn','logout');
      btn.onclick = () => removerDepoimento(i);
      div.appendChild(btn);
    }

    container.appendChild(div);
  });
}

// =================== Slides ===================
function adicionarSlide(){
  const url = document.getElementById('urlSlide').value.trim();
  if(!url) return;
  slides.push(url);
  localStorage.setItem('slides', JSON.stringify(slides));
  renderSlidesAdmin();
  document.getElementById('urlSlide').value = '';
  feedbackMensagem("feedback-slide");
}

function removerSlide(index){
  slides.splice(index,1);
  localStorage.setItem('slides', JSON.stringify(slides));
  renderSlidesAdmin();
  renderSlidesLanding();
}

function renderSlidesAdmin(){
  const container = document.getElementById('slidesAdmin');
  if(!container) return;
  container.innerHTML = '';
  slides.forEach((url,i)=>{
    const div = document.createElement('div');
    div.classList.add('slide-admin-box');
    div.innerHTML = `<img src="${url}" alt="Slide ${i+1}" style="max-width:100px">
      <button class="btn logout" onclick="removerSlide(${i})">Excluir</button>`;
    container.appendChild(div);
  });
}

function renderSlidesLanding(){
  const carousel = document.getElementById('carousel');
  if(!carousel) return;
  carousel.innerHTML = '';
  slides.forEach(url=>{
    const div = document.createElement('div');
    div.classList.add('slide');
    div.innerHTML = `<img src="${url}" alt="Slide">`;
    carousel.appendChild(div);
  });
  criarIndicadores();
}
