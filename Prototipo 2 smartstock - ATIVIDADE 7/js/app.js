
const estado = {
  logado: false,
  tipoMov: 'E',            
  tipoRelatorio: 'pos',    
  categoriaRelatorio: '',
  notificacoes: [true, true, false],
  nome: 'Lazaro Rezende',
  email: 'lazaro@empresa.com',
  filtros: { busca: '', categoria: '', status: '' },
  proximoId: 7,
  movimentacoesHoje: 23,
  totalEntradas: 1240,
  totalSaidas: 986,
  produtosExtras: 0,      
  produtos: [
    { id: 1, nome: 'Parafuso M8',           categoria: 'Ferragens',     qtd: 450, minimo: 100, preco: 0.35 },
    { id: 2, nome: 'Luva de proteção',      categoria: 'EPI',           qtd: 18,  minimo: 30,  preco: 12.90 },
    { id: 3, nome: 'Óleo hidráulico 20L',   categoria: 'Lubrificantes', qtd: 12,  minimo: 10,  preco: 289.00 },
    { id: 4, nome: 'Fita isolante',         categoria: 'Elétrica',      qtd: 5,   minimo: 20,  preco: 6.50 },
    { id: 5, nome: 'Capacete de segurança', categoria: 'EPI',           qtd: 42,  minimo: 15,  preco: 39.90 },
    { id: 6, nome: 'Filtro de ar',          categoria: 'Peças',         qtd: 8,   minimo: 10,  preco: 74.00 }
  ],

  movimentacoes: [
    { data: '25/11 14:32', produto: 'Parafuso M8',           tipo: 'E', qtd: 200 },
    { data: '25/11 11:10', produto: 'Luva de proteção',      tipo: 'S', qtd: 12 },
    { data: '25/11 09:45', produto: 'Fita isolante',         tipo: 'S', qtd: 15 },
    { data: '24/11 16:20', produto: 'Capacete de segurança', tipo: 'E', qtd: 30 },
    { data: '24/11 10:05', produto: 'Filtro de ar',          tipo: 'S', qtd: 4 },
    { data: '23/11 15:40', produto: 'Óleo hidráulico 20L',   tipo: 'S', qtd: 3 }
  ]
};

const MENU = [
  ['dashboard', '📊 Dashboard'],
  ['produtos', '📦 Produtos'],
  ['movimentacoes', '🔄 Movimentações'],
  ['relatorios', '📑 Relatórios'],
  ['configuracoes', '⚙️ Configurações']
];

const valorInicial = valorTotalEstoque();


const $ = (seletor) => document.querySelector(seletor);

function formatarMoeda(valor) {
  return 'R$ ' + valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function abaixoDoMinimo(produto) {
  return produto.qtd <= produto.minimo;
}

function etiquetaStatus(produto) {
  return abaixoDoMinimo(produto)
    ? '<span class="tag low">Repor</span>'
    : '<span class="tag ok">Normal</span>';
}

function listaCategorias() {
  return [...new Set(estado.produtos.map((p) => p.categoria))];
}

function valorTotalEstoque() {
  return estado.produtos.reduce((soma, p) => soma + p.qtd * p.preco, 0);
}

function iniciaisDoNome() {
  return estado.nome.split(' ').map((parte) => parte[0]).slice(0, 2).join('').toUpperCase();
}

function mostrarAviso(texto) {
  const aviso = $('#toast');
  aviso.textContent = texto;
  aviso.style.display = 'block';
  clearTimeout(mostrarAviso.timer);
  mostrarAviso.timer = setTimeout(() => (aviso.style.display = 'none'), 2600);
}

function irPara(rota) {
  location.hash = rota;
}

function linhasMovimentacoes(lista) {
  return lista.map((m) => `
    <tr>
      <td>${m.data}</td>
      <td>${m.produto}</td>
      <td><span class="tag ${m.tipo === 'E' ? 'in' : 'out'}">${m.tipo === 'E' ? 'Entrada' : 'Saída'}</span></td>
      <td>${m.qtd}</td>
    </tr>`).join('');
}

// Moldura comum: menu lateral + cabeçalho + conteúdo da tela
function montarLayout(rota, titulo, subtitulo, conteudo, botaoExtra = '') {
  const itensMenu = MENU.map(([id, texto]) =>
    `<a class="${id === rota ? 'on' : ''}" onclick="irPara('${id}')">${texto}</a>`).join('');

  return `
    <div class="app">
      <nav class="side">
        <div class="logo">Smart<span>Stock</span></div>
        ${itensMenu}
        <a style="margin-top:auto" onclick="sair()">🚪 Sair</a>
      </nav>
      <main class="main">
        <div class="top">
          <div><h1>${titulo}</h1><div class="sub">${subtitulo}</div></div>
          <div class="user">${botaoExtra}<div class="av">${iniciaisDoNome()}</div>${estado.nome.split(' ')[0]}</div>
        </div>
        ${conteudo}
      </main>
    </div>`;
}


// ---------- 3. TELAS ----------
const telas = {};

telas.login = () => `
  <div class="login">
    <div class="lh" style="background:linear-gradient(135deg,#0f172a,#1e3a8a);color:#fff;padding:64px;display:flex;flex-direction:column;justify-content:center">
      <div class="logo" style="font-size:40px">Smart<span>Stock</span></div>
      <p style="font-size:20px;color:#cbd5e1;max-width:420px;line-height:1.5">
        Plataforma inteligente de gestão de estoque. Controle produtos, movimentações e reposições em um só lugar.
      </p>
    </div>
    <div style="display:grid;place-items:center;padding:16px">
      <div class="card" style="width:380px;max-width:100%;padding:36px">
        <h1 style="margin-bottom:6px">Entrar</h1>
        <div class="sub" style="margin-bottom:24px">Acesse sua conta</div>
        <div class="f"><label>E-mail</label>
          <input id="loginEmail" placeholder="seu@email.com" onkeydown="if(event.key==='Enter')fazerLogin()"></div>
        <div class="f" style="margin-bottom:10px"><label>Senha</label>
          <input id="loginSenha" type="password" placeholder="••••••••" onkeydown="if(event.key==='Enter')fazerLogin()"></div>
        <div id="loginErro" class="err"></div>
        <div style="text-align:right;margin-bottom:22px">
          <a href="#login" style="color:#2563eb;font-size:13px"
             onclick="mostrarAviso('Link de recuperação enviado para seu e-mail');return false">Esqueci minha senha</a>
        </div>
        <button class="btn" style="width:100%" onclick="fazerLogin()">Entrar</button>
      </div>
    </div>
  </div>`;

telas.dashboard = () => {
  const valor = 84320 + (valorTotalEstoque() - valorInicial);
  const alertas = estado.produtos.filter(abaixoDoMinimo);
  const grafico = [[60, 45], [40, 55], [75, 50], [55, 70], [85, 60], [30, 25], [20, 15]]; // [entradas, saídas] em %
  const dias = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

  const barras = grafico.map((par, i) => `
    <div><span>
      <i style="height:${par[0]}%;background:#2563eb"></i>
      <i style="height:${par[1]}%;background:#f97316"></i>
    </span>${dias[i]}</div>`).join('');

  const listaAlertas = alertas.length
    ? alertas.map((p) => `<div class="alert"><b>${p.nome}</b><span>${p.qtd} / mín ${p.minimo}</span></div>`).join('')
    : '<div class="sub">Nenhum produto abaixo do mínimo.</div>';

  return montarLayout('dashboard', 'Dashboard', 'Visão geral do estoque', `
    <div class="cards">
      <div class="card"><div class="lbl">Total de produtos</div><div class="val">${128 + estado.produtosExtras}</div></div>
      <div class="card"><div class="lbl">Valor em estoque</div><div class="val">${formatarMoeda(valor).replace(',00', '')}</div></div>
      <div class="card"><div class="lbl">Abaixo do mínimo</div><div class="val red">${alertas.length}</div></div>
      <div class="card"><div class="lbl">Movimentações hoje</div><div class="val green">${estado.movimentacoesHoje}</div></div>
    </div>
    <div class="grid2">
      <div class="card">
        <h2>Entradas x Saídas (últimos 7 dias)</h2>
        <div class="bars">${barras}</div>
        <div class="sub" style="margin-top:10px">🟦 Entradas &nbsp; 🟧 Saídas</div>
      </div>
      <div class="card"><h2>⚠️ Alertas de reposição</h2>${listaAlertas}</div>
    </div>
    <div class="card" style="margin-top:16px">
      <h2>Últimas movimentações</h2>
      <table><tr><th>Data</th><th>Produto</th><th>Tipo</th><th>Qtd</th></tr>
        ${linhasMovimentacoes(estado.movimentacoes.slice(0, 3))}</table>
    </div>`);
};

telas.produtos = () => {
  const f = estado.filtros;
  const opcoesCategoria = listaCategorias()
    .map((c) => `<option ${f.categoria === c ? 'selected' : ''}>${c}</option>`).join('');

  return montarLayout('produtos', 'Gestão de Produtos', 'Cadastre, consulte, edite e exclua produtos', `
    <div class="card">
      <div class="row">
        <input placeholder="🔍 Buscar produto pelo nome..." style="flex:3" value="${f.busca}"
               oninput="estado.filtros.busca=this.value;atualizarTabelaProdutos()">
        <select onchange="estado.filtros.categoria=this.value;atualizarTabelaProdutos()">
          <option value="">Todas as categorias</option>${opcoesCategoria}
        </select>
        <select onchange="estado.filtros.status=this.value;atualizarTabelaProdutos()">
          <option value="">Todos os status</option>
          <option value="normal" ${f.status === 'normal' ? 'selected' : ''}>Normal</option>
          <option value="repor" ${f.status === 'repor' ? 'selected' : ''}>Repor</option>
        </select>
      </div>
      <table>
        <tr><th>ID</th><th>Nome</th><th>Categoria</th><th>Qtd</th><th>Est. mínimo</th><th>Preço</th><th>Status</th><th>Ações</th></tr>
        <tbody id="tabelaProdutos"></tbody>
      </table>
    </div>`, '<button class="btn" onclick="abrirModalProduto()">+ Novo produto</button>');
};

telas.movimentacoes = () => {
  const opcoes = estado.produtos.map((p) => `<option value="${p.id}">${p.nome}</option>`).join('');
  const classe = (tipo) => (estado.tipoMov === tipo ? 'sel' : 'no');

  return montarLayout('movimentacoes', 'Movimentação de Estoque', 'Registre entradas e saídas', `
    <div class="grid2" style="grid-template-columns:1fr 2fr">
      <div class="card">
        <h2>Nova movimentação</h2>
        <div class="f"><label>Tipo</label>
          <div class="row" style="margin:0">
            <button class="btn ${classe('E')}" onclick="estado.tipoMov='E';desenharTela()">⬆ Entrada</button>
            <button class="btn ${classe('S')}" onclick="estado.tipoMov='S';desenharTela()">⬇ Saída</button>
          </div>
        </div>
        <div class="f"><label>Produto</label>
          <select id="movProduto" onchange="atualizarPrevia()">${opcoes}</select></div>
        <div class="row">
          <div><label>Quantidade</label><input id="movQtd" type="number" min="1" value="10" oninput="atualizarPrevia()"></div>
          <div><label>Data</label><input id="movData" value="30/11/2026"></div>
        </div>
        <div class="sub" id="movPrevia" style="margin-bottom:16px"></div>
        <div id="movErro" class="err"></div>
        <button class="btn" style="width:100%" onclick="registrarMovimentacao()">Registrar movimentação</button>
      </div>
      <div class="card">
        <h2>Histórico</h2>
        <table><tr><th>Data</th><th>Produto</th><th>Tipo</th><th>Qtd</th></tr>
          ${linhasMovimentacoes(estado.movimentacoes)}</table>
      </div>
    </div>`);
};

telas.relatorios = () => {
  const tipo = estado.tipoRelatorio;
  const categoria = estado.categoriaRelatorio;
  const produtos = estado.produtos.filter((p) => !categoria || p.categoria === categoria);
  const titulos = { pos: 'Posição de estoque', mov: 'Movimentações por período', min: 'Produtos abaixo do mínimo' };

  let tabela;
  if (tipo === 'mov') {
    tabela = `<table><tr><th>Data</th><th>Produto</th><th>Tipo</th><th>Qtd</th></tr>${linhasMovimentacoes(estado.movimentacoes)}</table>`;
  } else {
    const lista = tipo === 'min' ? produtos.filter(abaixoDoMinimo) : produtos;
    const linhas = lista.map((p) => `
      <tr><td>${p.nome}</td><td>${p.categoria}</td><td>${p.qtd}</td>
          <td>${formatarMoeda(p.qtd * p.preco)}</td><td>${etiquetaStatus(p)}</td></tr>`).join('');
    tabela = `<table><tr><th>Produto</th><th>Categoria</th><th>Qtd</th><th>Valor total</th><th>Status</th></tr>
      ${linhas || '<tr><td colspan="5">Nenhum item encontrado.</td></tr>'}</table>`;
  }

  const opcoesCategoria = listaCategorias()
    .map((c) => `<option ${categoria === c ? 'selected' : ''}>${c}</option>`).join('');
  const sel = (valor) => (tipo === valor ? 'selected' : '');

  return montarLayout('relatorios', 'Relatórios', 'Relatórios gerenciais de estoque', `
    <div class="card" style="margin-bottom:16px">
      <div class="row" style="margin:0;align-items:flex-end">
        <div><label>Tipo de relatório</label>
          <select id="relTipo">
            <option value="pos" ${sel('pos')}>Posição de estoque</option>
            <option value="mov" ${sel('mov')}>Movimentações por período</option>
            <option value="min" ${sel('min')}>Produtos abaixo do mínimo</option>
          </select></div>
        <div><label>Data inicial</label><input value="01/11/2026"></div>
        <div><label>Data final</label><input value="30/11/2026"></div>
        <div><label>Categoria</label>
          <select id="relCategoria"><option value="">Todas</option>${opcoesCategoria}</select></div>
        <button class="btn" style="flex:0 0 auto" onclick="gerarRelatorio()">Gerar</button>
      </div>
    </div>
    <div class="cards">
      <div class="card"><div class="lbl">Entradas no período</div><div class="val green">${estado.totalEntradas.toLocaleString('pt-BR')} un.</div></div>
      <div class="card"><div class="lbl">Saídas no período</div><div class="val" style="color:#f97316">${estado.totalSaidas.toLocaleString('pt-BR')} un.</div></div>
      <div class="card"><div class="lbl">Produtos para repor</div><div class="val red">${estado.produtos.filter(abaixoDoMinimo).length}</div></div>
    </div>
    <div class="card">
      <div class="top" style="margin-bottom:10px">
        <h2 style="margin:0">${titulos[tipo]}</h2>
        <div>
          <button class="btn2" onclick="mostrarAviso('📄 PDF gerado')">📄 PDF</button>
          <button class="btn2" onclick="mostrarAviso('📊 Excel gerado')">📊 Excel</button>
        </div>
      </div>
      ${tabela}
    </div>`);
};

telas.configuracoes = () => {
  const nomes = ['Alertas de reposição no sistema', 'Alertas por e-mail', 'Alertas por WhatsApp'];
  const interruptores = nomes.map((nome, i) => `
    <div class="set"><span>${nome}</span>
      <span class="toggle ${estado.notificacoes[i] ? '' : 'off'}" onclick="alternarNotificacao(${i})"></span></div>`).join('');
  const integracoes = ['🤖 Agente de IA', '🔗 N8N (automações)'].map((nome) => `
    <div class="set"><span>${nome}</span>
      <span class="tag" style="background:#f3e8ff;color:#7e22ce;cursor:pointer"
            onclick="mostrarAviso('Integração disponível em breve')">Em breve</span></div>`).join('');

  return montarLayout('configuracoes', 'Configurações', 'Conta, notificações e integrações', `
    <div class="grid2" style="grid-template-columns:1fr 1fr">
      <div class="card">
        <h2>Perfil</h2>
        <div class="f"><label>Nome</label><input id="cfgNome" value="${estado.nome}"></div>
        <div class="f"><label>E-mail</label><input id="cfgEmail" value="${estado.email}"></div>
        <div class="f"><label>Nova senha</label><input type="password" placeholder="••••••••"></div>
        <button class="btn" onclick="salvarPerfil()">Salvar alterações</button>
      </div>
      <div class="card">
        <h2>Notificações</h2>${interruptores}
        <h2 style="margin-top:22px">Integrações (em breve)</h2>${integracoes}
      </div>
    </div>`);
};


// ---------- 4. AÇÕES ----------
function fazerLogin() {
  const email = $('#loginEmail').value.trim();
  const senha = $('#loginSenha').value;

  if (!/\S+@\S+\.\S+/.test(email)) return ($('#loginErro').textContent = 'Informe um e-mail válido.');
  if (senha.length < 4) return ($('#loginErro').textContent = 'A senha deve ter ao menos 4 caracteres.');

  estado.logado = true;
  irPara('dashboard');
}

function sair() {
  estado.logado = false;
  irPara('login');
  mostrarAviso('Sessão encerrada');
}

// --- Produtos ---
function atualizarTabelaProdutos() {
  const { busca, categoria, status } = estado.filtros;
  const lista = estado.produtos.filter((p) =>
    p.nome.toLowerCase().includes(busca.toLowerCase()) &&
    (!categoria || p.categoria === categoria) &&
    (!status || (status === 'repor') === abaixoDoMinimo(p)));

  $('#tabelaProdutos').innerHTML = lista.map((p) => `
    <tr>
      <td>${p.id}</td><td>${p.nome}</td><td>${p.categoria}</td><td>${p.qtd}</td><td>${p.minimo}</td>
      <td>${formatarMoeda(p.preco)}</td><td>${etiquetaStatus(p)}</td>
      <td class="acts"><a onclick="abrirModalProduto(${p.id})">Editar</a>
          <a class="del" onclick="excluirProduto(${p.id})">Excluir</a></td>
    </tr>`).join('') || '<tr><td colspan="8">Nenhum produto encontrado.</td></tr>';
}

function abrirModalProduto(id) {
  const p = estado.produtos.find((x) => x.id === id) || { nome: '', categoria: '', qtd: 0, minimo: 0, preco: 0 };
  const modal = document.createElement('div');
  modal.className = 'mask';
  modal.id = 'modal';
  modal.innerHTML = `
    <div class="modal">
      <h2>${id ? 'Editar' : 'Novo'} produto</h2>
      <div class="f"><label>Nome</label><input id="prodNome" value="${p.nome}"></div>
      <div class="f"><label>Categoria</label><input id="prodCategoria" value="${p.categoria}"></div>
      <div class="row">
        <div><label>Quantidade</label><input id="prodQtd" type="number" value="${p.qtd}"></div>
        <div><label>Est. mínimo</label><input id="prodMinimo" type="number" value="${p.minimo}"></div>
      </div>
      <div class="f"><label>Preço (R$)</label><input id="prodPreco" type="number" step="0.01" value="${p.preco}"></div>
      <div id="prodErro" class="err"></div>
      <div class="row" style="margin:0">
        <button class="btn2" onclick="$('#modal').remove()">Cancelar</button>
        <button class="btn" onclick="salvarProduto(${id || 0})">Salvar</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
}

function salvarProduto(id) {
  const dados = {
    nome: $('#prodNome').value.trim(),
    categoria: $('#prodCategoria').value.trim(),
    qtd: Number($('#prodQtd').value),
    minimo: Number($('#prodMinimo').value),
    preco: Number($('#prodPreco').value)
  };

  if (!dados.nome || !dados.categoria || dados.qtd < 0 || dados.minimo < 0 || !(dados.preco > 0)) {
    $('#prodErro').textContent = 'Preencha todos os campos com valores válidos.';
    return;
  }

  if (id) {
    Object.assign(estado.produtos.find((p) => p.id === id), dados);
    mostrarAviso('Produto atualizado');
  } else {
    estado.produtos.push({ id: estado.proximoId++, ...dados });
    estado.produtosExtras++;
    mostrarAviso('Produto cadastrado');
  }
  $('#modal').remove();
  desenharTela();
}

function excluirProduto(id) {
  const produto = estado.produtos.find((p) => p.id === id);
  if (!confirm(`Excluir "${produto.nome}"?`)) return;

  estado.produtos = estado.produtos.filter((p) => p.id !== id);
  estado.produtosExtras--;
  desenharTela();
  mostrarAviso('Produto excluído');
}

// --- Movimentações ---
function atualizarPrevia() {
  const produto = estado.produtos.find((p) => p.id === Number($('#movProduto').value));
  const qtd = Number($('#movQtd').value) || 0;
  const depois = estado.tipoMov === 'E' ? produto.qtd + qtd : produto.qtd - qtd;

  $('#movPrevia').innerHTML =
    `Estoque atual: <b>${produto.qtd}</b> → após: <b class="${depois < 0 ? 'red' : 'green'}">${depois}</b>`;
}

function registrarMovimentacao() {
  const produto = estado.produtos.find((p) => p.id === Number($('#movProduto').value));
  const qtd = parseInt($('#movQtd').value, 10);

  if (!(qtd > 0)) return ($('#movErro').textContent = 'Informe uma quantidade maior que zero.');
  // Regra RF07: a saída não pode deixar o estoque negativo
  if (estado.tipoMov === 'S' && qtd > produto.qtd) {
    return ($('#movErro').textContent = `Saída maior que o estoque disponível (${produto.qtd}).`);
  }

  const dia = $('#movData').value.slice(0, 5) || '30/11';
  const hora = new Date().toTimeString().slice(0, 5);

  if (estado.tipoMov === 'E') { produto.qtd += qtd; estado.totalEntradas += qtd; }
  else                        { produto.qtd -= qtd; estado.totalSaidas += qtd; }

  estado.movimentacoes.unshift({ data: `${dia} ${hora}`, produto: produto.nome, tipo: estado.tipoMov, qtd });
  estado.movimentacoesHoje++;

  const virouAlerta = estado.tipoMov === 'S' && abaixoDoMinimo(produto);
  desenharTela();
  mostrarAviso('Movimentação registrada' + (virouAlerta ? ` ⚠️ ${produto.nome} abaixo do mínimo` : ''));
}

// --- Relatórios e configurações ---
function gerarRelatorio() {
  estado.tipoRelatorio = $('#relTipo').value;
  estado.categoriaRelatorio = $('#relCategoria').value;
  desenharTela();
  mostrarAviso('Relatório gerado');
}

function alternarNotificacao(i) {
  estado.notificacoes[i] = !estado.notificacoes[i];
  desenharTela();
}

function salvarPerfil() {
  const nome = $('#cfgNome').value.trim();
  const email = $('#cfgEmail').value.trim();
  if (!nome || !/\S+@\S+\.\S+/.test(email)) return mostrarAviso('Informe nome e e-mail válidos');

  estado.nome = nome;
  estado.email = email;
  desenharTela();
  mostrarAviso('Alterações salvas');
}


// ---------- 5. ROTEAMENTO ----------
// A tela mostrada depende do #hash da URL (ex.: #produtos)
function desenharTela() {
  let rota = location.hash.slice(1);
  if (!telas[rota]) rota = 'login';
  if (!estado.logado && rota !== 'login') rota = 'login';   // protege as telas internas
  if (estado.logado && rota === 'login') rota = 'dashboard';

  $('#root').innerHTML = telas[rota]();
  if (rota === 'produtos') atualizarTabelaProdutos();
  if (rota === 'movimentacoes') atualizarPrevia();
}

addEventListener('hashchange', desenharTela);
desenharTela();
