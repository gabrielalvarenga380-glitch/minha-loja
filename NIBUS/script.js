// Scroll suave para os links do menu
document.querySelectorAll('.menu a').forEach(link => {
  link.addEventListener('click', function(e) {
    if (this.getAttribute('href').startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });
});

// Efeito "pop" nos botões de comprar
document.querySelectorAll('.produto button').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.style.transform = 'scale(1.1)';
    setTimeout(() => {
      btn.style.transform = 'scale(1)';
    }, 150);
  });
});

// Fade-in das seções ao rolar a página
const sections = document.querySelectorAll('section');

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('fade-in');
    }
  });
}, { threshold: 0.2 });

sections.forEach(section => observer.observe(section));

// -------------------- LOGIN / CADASTRO / CARRINHO --------------------

const modal = document.getElementById("modalLogin");
const btnLogin = document.getElementById("btnLogin");
const fecharModal = document.querySelector(".fechar");
const formLogin = document.getElementById("formLogin");
const formCadastro = document.getElementById("formCadastro");
const tabLogin = document.getElementById("tabLogin");
const tabCadastro = document.getElementById("tabCadastro");
const contadorCarrinho = document.getElementById("contadorCarrinho");

let carrinho = 0;
let usuarioLogado = null;

// Abrir modal
btnLogin.addEventListener("click", () => modal.style.display = "block");

// Fechar modal
fecharModal.addEventListener("click", () => modal.style.display = "none");
window.addEventListener("click", e => {
  if (e.target === modal) modal.style.display = "none";
});

// Alternar abas Login/Cadastro
tabLogin.addEventListener("click", () => {
  formLogin.classList.remove("oculto");
  formCadastro.classList.add("oculto");
  tabLogin.classList.add("ativo");
  tabCadastro.classList.remove("ativo");
});
tabCadastro.addEventListener("click", () => {
  formCadastro.classList.remove("oculto");
  formLogin.classList.add("oculto");
  tabCadastro.classList.add("ativo");
  tabLogin.classList.remove("ativo");
});

// Cadastro real
formCadastro.addEventListener("submit", async e => {
  e.preventDefault();
  const nome = document.getElementById("cadNome").value;
  const email = document.getElementById("cadEmail").value;
  const senha = document.getElementById("cadSenha").value;
  const cep = document.getElementById("cadCep").value;
  const endereco = document.getElementById("cadEndereco").value;
  const numero = document.getElementById("cadNumero").value;

  try {
    const resposta = await fetch("/api/cadastro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, email, senha, cep, endereco, numero })
    });
    const dados = await resposta.json();
    if (dados.sucesso) {
      mostrarNotificacao(`🎉 Bem-vindo(a), ${nome}! Cadastro realizado com sucesso.`, "sucesso");
      modal.style.display = "none";
    } else {
      mostrarNotificacao(dados.erro || "Erro ao cadastrar.", "erro");
    }
  } catch {
    mostrarNotificacao("Erro ao conectar ao servidor.", "erro");
  }
});

// Login real
formLogin.addEventListener("submit", async e => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value;
  const senha = document.getElementById("loginSenha").value;

  try {
    const resposta = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, senha })
    });
    const dados = await resposta.json();
    if (dados.sucesso) {
      usuarioLogado = dados.usuario.email;
      mostrarNotificacao(`👋 Olá, ${dados.usuario.nome}! Login realizado com sucesso.`, "sucesso");
      modal.style.display = "none";
      btnLogin.textContent = "Minha Conta";
      adicionarBotaoLogout();
    } else {
      mostrarNotificacao(dados.erro || "Email ou senha incorretos.", "erro");
    }
  } catch {
    mostrarNotificacao("Erro ao conectar ao servidor.", "erro");
  }
});

// Função Logout
function adicionarBotaoLogout() {
  const sair = document.createElement("button");
  sair.textContent = "Sair";
  sair.className = "icon-btn";
  sair.id = "btnSair";
  btnLogin.insertAdjacentElement("afterend", sair);
  sair.addEventListener("click", () => {
    usuarioLogado = null;
    mostrarNotificacao("Você saiu da conta.", "info");
    btnLogin.textContent = "Entrar";
    sair.remove();
  });
}

// Carrinho visual
document.querySelectorAll(".produto button").forEach(btn => {
  btn.addEventListener("click", () => {
    carrinho++;
    contadorCarrinho.textContent = carrinho;
    mostrarNotificacao(`🛒 Produto adicionado! (${carrinho} itens)`, "sucesso");
  });
});

// Mostrar/Ocultar senha
function toggleSenha(idCampo, elemento) {
  const campo = document.getElementById(idCampo);
  if (campo.type === "password") {
    campo.type = "text";
    elemento.textContent = "🙈";
  } else {
    campo.type = "password";
    elemento.textContent = "👁️";
  }
}

// ======= Função para mostrar notificações =======
function mostrarNotificacao(mensagem, tipo = "info") {
  const container = document.getElementById("notificacoes");
  const toast = document.createElement("div");
  toast.className = `toast ${tipo}`;
  toast.textContent = mensagem;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3500);
}
