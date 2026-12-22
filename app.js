/* Minhas Despesas - app (HTML + JS puro, dados no Supabase) */
(function () {
  "use strict";

  const FIXAS_INICIAIS = ["Dízimo", "Cartão de crédito", "Academia", "Moto", "Gasolina", "Cabelo", "Celular"];
  const NOMES_MES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
  const ABREV_MES = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];

  // ---------------- Ícones ----------------
  const ICONES = window.ICONES || {};
  const ic = (nome, extra = "") =>
    `<svg class="ic ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nome] || ICONES.tag || ""}</svg>`;
  let nLogo = 0;
  const LOGO = () => { const id = "lgLogo" + (++nLogo); return `<svg viewBox="0 0 44 44" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#22B07F"/><stop offset="1" stop-color="#0A6A4D"/></linearGradient></defs>
    <path d="M9 12.5 27.5 6.2a2.4 2.4 0 0 1 3.1 1.6l1.5 4.7Z" fill="#7FD3AA"/>
    <rect x="4" y="11" width="34" height="26" rx="7" fill="url(#${id})"/>
    <rect x="25.5" y="19.5" width="14" height="10" rx="5" fill="#0B5B43"/>
    <circle cx="31" cy="24.5" r="2.1" fill="#fff"/></svg>`; };
  const ONDA = `<svg class="onda" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
    <path d="M140 200 C 230 150, 260 70, 400 40 L400 200 Z" fill="rgba(255,255,255,.07)"/>
    <path d="M250 200 C 310 160, 330 110, 400 95 L400 200 Z" fill="rgba(255,255,255,.07)"/></svg>`;

  function pintarIconesEstaticos() {
    document.querySelectorAll("i[data-ic]").forEach((el) => {
      const extra = el.className || "";
      el.outerHTML = ic(el.dataset.ic, extra);
    });
    document.querySelectorAll("[data-logo]").forEach((el) => (el.innerHTML = LOGO()));
  }
  pintarIconesEstaticos();

  // Ícone pela descrição (sem acento, minúsculo)
  const REGRAS_ICONE = [
    [/\b(imprestimo|emprestimo|parcela emprest)/, "banknote"],
    [/\b(dizimo|oferta|igreja|doacao|donate|donates|dizimo comiss)/, "heart"],
    [/\b(amigo oculto|migo ocult|dia (das )?mulheres|dia dos pais|dia das maes)/, "gift"],
    [/\b(passeio|saida|parque|cosplay|show|viagem|ingresso|balada|festa)\b/, "film"],
    [/\b(coca|cocas|coquinha|refri|refrigerante|guarana|monster|sprite|smooth|milk|suco|energetico|energet|cerveja|agua de coco)/, "cup-soda"],
    [/\b(lache|laches|sslgados|empada|empadas|sand nat|sanduiche|peixero|peixe|porcao)/, "hamburger"],
    [/\b(oggi|ogi)\b/, "ice-cream-cone"],
    [/\b(ovo|ovos|panetone|oanetones|chiquin|churros|bis|crunch|danone|danones|leite ferm|eggy|biscoit|barrinha|barrinhas|dadin|pacoq|bombom|brigadeiro)\b/, "cake"],
    [/\b(biscoit|panetone|oanetone|brigadeiro|bombom)/, "cake"],
    [/\b(morango|morangos|fruta|verdura|hortifruti|emrcearia)/, "shopping-cart"],
    [/\b(pres|presen|presente)\b/, "gift"],
    [/\b(shoppi|carteira)\b/, "shopping-bag"],
    [/\b(mp cart|mp cartao)\b/, "credit-card"],
    [/\b(gatorade)\b/, "cup-soda"],
    [/\b(jogo|game|games|game pass|table top|ride|hotweels|hot wheels|carrinho|carrin|brinquedo|controle|steam|playstation|xbox)\b/, "gamepad-2"],
    [/\b(pelicula|fonte|alexa|lampada|lamp|filtro linha|adaptador|adap|supressor|suporte|mic|microfone|kit vonix|ventilador|tv|fone|cabo|carregador|capinha)\b/, "plug"],
    [/\b(faxineira|diarista|gas)\b/, "house"],
    [/\b(facul|inscricao)/, "graduation-cap"],
    [/\b(restau|lanchonete)/, "utensils"],
    [/\b(capsula|capsulas)\b/, "coffee"],
    [/\b(gasilina|oleo)\b/, "fuel"],
    [/\b(luva|luvas|cinto|cintos|bone)\b/, "shirt"],
    [/\b(embalagem|embalagens|copo|canudo|garrafa)\b/, "shopping-bag"],
    [/\b(ir|imposto|taxa|multa|iptu)\b/, "receipt"],
    [/\b(cartao|credito|nubank|fatura)/, "credit-card"],
    [/\b(academia|whey|suplement|crossfit)/, "dumbbell"],
    [/\b(moto|capacete)/, "motorbike"],
    [/\b(gasolina|gasola|combust|posto|etanol)/, "fuel"],
    [/\b(cabelo|barb|progressiva|salao)/, "scissors"],
    [/\b(cell|cel|celular|recarga|telefone|chip)\b/, "smartphone"],
    [/\b(farmacia|remedio|drogaria|minoxidil|pomada)/, "pill"],
    [/\b(medic|consulta|exame|nutri|dentista|avaliacao)/, "stethoscope"],
    [/\b(present|niver|aniversario)/, "gift"],
    [/\bpizza/, "pizza"],
    [/\b(sorvete|picole|sorvetes)/, "ice-cream-cone"],
    [/\b(acai|acaik)/, "soup"],
    [/\b(lanche|lanches|hamburg|burger|texas|salgad|coxinha|pastel|sanduich|marmit)/, "hamburger"],
    [/\b(almoco|jantar|restaur|porcao|comida|churrasc|merenda)/, "utensils"],
    [/\b(padaria|cafe|cafes)/, "coffee"],
    [/\b(bolo|doce|chocolate|choc)/, "cake"],
    [/\b(mercado|mercad|cesta|compras|quitanda|mercearia|feira)/, "shopping-cart"],
    [/\b(shopping|shopp|loja|meli|amz|amazon|shopee|ml)\b/, "shopping-bag"],
    [/\b(cine|cinema|filme|netflix|streaming)/, "film"],
    [/\b(faculdade|curso|prova|escola|livro|sub)\b/, "graduation-cap"],
    [/\b(net|internet|wifi)\b/, "wifi"],
    [/\b(luz|energia)\b/, "zap"],
    [/\b(agua)\b/, "droplet"],
    [/\b(ipva|carro|captiva|uber|estacion|placa)/, "car"],
    [/\b(roupa|blusa|camis|cueca|calca|tenis|sapato)/, "shirt"],
    [/\b(fralda|bebe|nenem|bb)\b/, "baby"],
    [/\b(pet|racao|cachorro|gato)\b/, "dog"],
    [/\b(perfume|shampoo|desodor|barbeador|creme)/, "sparkles"],
    [/\b(casa|aluguel|condominio)\b/, "house"],
    [/\b(salario)/, "banknote"],
    [/\b(comiss|bonus|ganho|rendimento|venda|ecomm|13)/, "hand-coins"],
    [/\b(aposent|reserva|guardad|investi)/, "piggy-bank"],
  ];
  const PADRAO_TIPO = { variavel: "tag", receita: "banknote", guardado: "piggy-bank", fixa: "receipt" };
  const NOME_CATEGORIA = {
    hamburger: "Lanches", utensils: "Refeições", coffee: "Padaria e café", cake: "Doces", "ice-cream-cone": "Sorvetes",
    soup: "Açaí", pizza: "Pizza", "shopping-cart": "Mercado", "shopping-bag": "Compras", gift: "Presentes",
    pill: "Farmácia", stethoscope: "Saúde", fuel: "Combustível", car: "Carro", motorbike: "Moto", film: "Lazer",
    "graduation-cap": "Estudos", wifi: "Internet", zap: "Luz", droplet: "Água", shirt: "Roupas", baby: "Bebê",
    dog: "Pet", sparkles: "Cuidados pessoais", house: "Casa", scissors: "Cabelo", smartphone: "Celular",
    "credit-card": "Cartão", heart: "Dízimo e doações", dumbbell: "Academia", tag: "Outros",
    banknote: "Empréstimos", "cup-soda": "Bebidas", "gamepad-2": "Jogos e brinquedos", plug: "Eletrônicos",
    receipt: "Impostos e taxas",
  };
  function iconeDe(texto, tipo) {
    const n = Importador.norm(texto);
    for (const [re, nome] of REGRAS_ICONE) if (re.test(n)) return nome;
    return PADRAO_TIPO[tipo] || "tag";
  }

  // Agrupa gastos variáveis por categoria (pelo ícone que a descrição recebe)
  function cartaoCategorias(titulo, variaveis) {
    const tot = {};
    for (const l of variaveis) {
      const icone = iconeDe(l.descricao.replace(/\s*\(\d+\/\d+\)$/, ""), "variavel");
      const nome = NOME_CATEGORIA[icone] || "Outros";
      (tot[nome] ||= { nome, icone, valor: 0 }).valor += Number(l.valor);
    }
    let lista = Object.values(tot).sort((a, b) => b.valor - a.valor);
    if (lista.length > 7) {
      const resto = lista.slice(6);
      lista = lista.slice(0, 6).concat([{ nome: "Demais", icone: "tag", valor: resto.reduce((s, x) => s + x.valor, 0) }]);
    }
    const total = lista.reduce((s, x) => s + x.valor, 0);
    const max = Math.max(1, ...lista.map((x) => x.valor));
    return `<section class="cartao categorias">
      <h2 class="cartao-titulo">${ic("chart-no-axes-column")}${titulo}<span class="total">${brl(total)}</span></h2>
      ${lista.length ? lista.map((c) => `<div class="cat-linha">${ic(c.icone)}
          <span class="cat-nome">${esc(c.nome)}</span>
          <span class="cat-barra"><div style="width:${(c.valor / max) * 100}%"></div></span>
          <span class="cat-valor">${brl(c.valor)}<small>${Math.round((c.valor / total) * 100)}%</small></span></div>`).join("")
        : `<p class="vazio">Nenhum gasto variável ainda.</p>`}
    </section>`;
  }

  // ---------------- Supabase ----------------
  const cfg = window.APP_CONFIG || {};
  const $app = document.getElementById("app");
  if (!cfg.SUPABASE_URL || cfg.SUPABASE_URL.includes("COLE-AQUI") || !window.supabase) {
    document.body.classList.remove("deslogado");
    $app.innerHTML = `<div class="cartao"><h2>Falta configurar</h2>
      <p>Abra o arquivo <b>config.js</b> e cole a URL e a chave pública do seu projeto Supabase (veja o LEIAME).</p></div>`;
    return;
  }
  const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY);

  // ---------------- Estado ----------------
  const hoje = new Date();
  const st = {
    user: null,
    aba: "mes",
    ano: hoje.getFullYear(),
    mes: hoje.getMonth() + 1,
    fixas: [],
    lancs: [],
    tipoRapido: "variavel",
    popAno: hoje.getFullYear(),
    prev: null,          // totais do mês anterior (comparação)
    todos: null,         // cache de todos os lançamentos (busca)
    busca: { texto: "", ano: "", tipo: "" },
  };

  // ---------------- Utilitários ----------------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const brl = (v) => fmt.format(v || 0).replace(/\u00a0/g, " ");
  const fmtN = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
  const num2 = (v) => (v === null || v === undefined || v === "" ? "" : Number(v).toFixed(2).replace(".", ","));
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (a, m, d) => `${a}-${pad(m)}-${pad(d)}`;
  const inicioMes = (a, m) => iso(a, m, 1);
  const proxMes = (a, m) => (m === 12 ? iso(a + 1, 1, 1) : iso(a, m + 1, 1));
  const diasNoMes = (a, m) => new Date(a, m, 0).getDate();
  const ehMesAtual = () => st.ano === hoje.getFullYear() && st.mes === hoje.getMonth() + 1;

  function lerValor(txt) {
    let s = String(txt ?? "").trim().replace(/[R$\s\u00a0—-]/g, "");
    if (!s) return null;
    if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
    const v = Number(s);
    return isFinite(v) && v >= 0 ? Math.round(v * 100) / 100 : NaN;
  }

  // "10%" -> { percentual: 10, valor_padrao: null } · "50" -> { valor_padrao: 50, percentual: null } · "" -> ambos null
  function lerPadrao(txt) {
    const t = String(txt ?? "").trim();
    if (!t || t === "—") return { valor_padrao: null, percentual: null };
    if (t.includes("%")) {
      const p = Number(t.replace("%", "").replace(",", ".").trim());
      return p > 0 && p <= 100 ? { percentual: Math.round(p * 100) / 100, valor_padrao: null } : null;
    }
    const v = lerValor(t);
    return Number.isNaN(v) ? null : { valor_padrao: v, percentual: null };
  }

  let avisoTimer;
  function aviso(msg, ruim) {
    const el = document.getElementById("aviso");
    el.textContent = msg; el.className = "aviso" + (ruim ? " ruim" : ""); el.hidden = false;
    clearTimeout(avisoTimer); avisoTimer = setTimeout(() => (el.hidden = true), ruim ? 5000 : 2200);
  }
  function checar({ error }, oque) {
    if (error) { console.error(error); aviso(`Erro ao ${oque}: ${error.message}`, true); throw error; }
  }

  // ---------------- Dados ----------------
  async function carregarFixas() {
    const r = await sb.from("despesas_fixas").select("*").order("ordem").order("nome");
    checar(r, "carregar despesas fixas");
    st.fixas = r.data;
    if (!st.fixas.length) {
      const r2 = await sb.from("despesas_fixas").insert(FIXAS_INICIAIS.map((nome, i) => ({ nome, ordem: i }))).select();
      checar(r2, "criar despesas fixas");
      st.fixas = r2.data.sort((a, b) => a.ordem - b.ordem);
    }
  }

  async function carregarMes(semSync) {
    const r = await sb.from("lancamentos").select("*")
      .gte("data", inicioMes(st.ano, st.mes)).lt("data", proxMes(st.ano, st.mes))
      .order("data", { ascending: false }).order("criado_em", { ascending: false });
    checar(r, "carregar o mês");
    st.lancs = r.data;
    const aAnt = st.mes === 1 ? st.ano - 1 : st.ano, mAnt = st.mes === 1 ? 12 : st.mes - 1;
    const rp = await sb.from("lancamentos").select("tipo, valor").gte("data", inicioMes(aAnt, mAnt)).lt("data", inicioMes(st.ano, st.mes));
    checar(rp, "carregar o mês anterior");
    st.prev = rp.data.length ? { ...totaisDe(rp.data), nome: ABREV_MES[mAnt - 1].toLowerCase() } : null;
    st.todos = null; // dados mudaram: a busca recarrega
    if (!semSync && (await sincronizarPercentuais())) await carregarMes(true);
  }

  // ---------------- Fixas por porcentagem (dízimo 10%, oferta 3%…) ----------------
  const ehPct = (f) => f.percentual !== null && f.percentual !== undefined && Number(f.percentual) > 0;
  const fmtPct = (v) => String(Number(v)).replace(".", ",") + "%";
  // Do mês atual em diante o valor é calculado; meses passados ficam com o que foi lançado.
  const mesAutomatico = () => st.ano * 12 + st.mes >= hoje.getFullYear() * 12 + hoje.getMonth() + 1;
  async function sincronizarPercentuais() {
    if (!mesAutomatico()) return false;
    const pcts = st.fixas.filter((f) => f.ativo && ehPct(f));
    if (!pcts.length) return false;
    const entradas = st.lancs.filter((l) => l.tipo === "receita").reduce((s, l) => s + Number(l.valor), 0);
    let mudou = false;
    for (const f of pcts) {
      const alvo = Math.round(entradas * Number(f.percentual)) / 100;
      const atual = st.lancs.find((l) => l.tipo === "fixa" && l.fixa_id === f.id);
      if (!alvo) {
        if (atual) { checar(await sb.from("lancamentos").delete().eq("id", atual.id), "atualizar " + f.nome); mudou = true; }
      } else if (!atual) {
        checar(await sb.from("lancamentos").insert({ tipo: "fixa", fixa_id: f.id, descricao: f.nome, valor: alvo, data: inicioMes(st.ano, st.mes) }), "calcular " + f.nome);
        mudou = true;
      } else if (Math.abs(Number(atual.valor) - alvo) > 0.004) {
        checar(await sb.from("lancamentos").update({ valor: alvo }).eq("id", atual.id), "atualizar " + f.nome);
        mudou = true;
      }
    }
    return mudou;
  }

  async function buscarTudo(colunas, de, ate) {
    const todos = [];
    for (let i = 0; ; i += 1000) {
      let q = sb.from("lancamentos").select(colunas).order("data").order("id").range(i, i + 999);
      if (de) q = q.gte("data", de);
      if (ate) q = q.lt("data", ate);
      const r = await q;
      checar(r, "buscar lançamentos");
      todos.push(...r.data);
      if (r.data.length < 1000) break;
    }
    return todos;
  }

  function totaisDe(lancs) {
    const t = { receita: 0, fixa: 0, variavel: 0, guardado: 0 };
    for (const l of lancs) t[l.tipo] = (t[l.tipo] || 0) + Number(l.valor);
    for (const k in t) t[k] = Math.round(t[k] * 100) / 100;
    t.gastos = Math.round((t.fixa + t.variavel) * 100) / 100;
    t.sobra = Math.round((t.receita - t.fixa - t.variavel - t.guardado) * 100) / 100;
    return t;
  }

  // ---------------- Navegação / cabeçalho ----------------
  function atualizarTopo() {
    document.body.classList.toggle("deslogado", !st.user);
    document.body.classList.toggle("aba-ajustes", st.aba === "ajustes");
    document.getElementById("titulo").textContent =
      st.aba === "mes" ? "Visão mensal" : st.aba === "ano" ? "Visão anual" : st.aba === "busca" ? "Buscar lançamentos" : "Ajustes";
    document.getElementById("periodoWrap").hidden = st.aba === "ajustes" || st.aba === "busca";
    document.getElementById("rotuloPeriodo").textContent = st.aba === "ano" ? String(st.ano) : `${NOMES_MES[st.mes - 1]} ${st.ano}`;
    document.querySelectorAll("[data-aba]").forEach((b) => b.classList.toggle("ativa", b.dataset.aba === st.aba));
    document.getElementById("usuarioSidebar").textContent = st.user ? st.user.email : "";
    fecharPop();
  }
  document.querySelectorAll("[data-aba]").forEach((b) => (b.onclick = () => abrir(b.dataset.aba)));

  async function abrir(aba) {
    st.aba = aba;
    atualizarTopo();
    try {
      if (aba === "mes") { await carregarMes(); await autoPreencherFixas(); telaMes(); }
      else if (aba === "ano") await telaAno();
      else if (aba === "busca") await telaBusca();
      else telaAjustes();
    } catch (e) { /* aviso já mostrado */ }
    window.scrollTo(0, 0);
  }

  // Seletor de período (mês/ano)
  const $pop = document.getElementById("popPeriodo");
  function fecharPop() { $pop.hidden = true; }
  function desenharPop() {
    if (st.aba === "ano") {
      const anos = []; for (let a = hoje.getFullYear() + 1; a >= hoje.getFullYear() - 7; a--) anos.push(a);
      $pop.innerHTML = `<div class="pop-topo"><span>Escolha o ano</span></div>
        <div class="pop-grade">${anos.map((a) => `<button data-ano="${a}" class="${a === st.ano ? "sel" : ""}">${a}</button>`).join("")}</div>`;
    } else {
      $pop.innerHTML = `<div class="pop-topo">
          <button data-nav="-1" aria-label="Ano anterior">${ic("chevron-left")}</button>
          <span>${st.popAno}</span>
          <button data-nav="1" aria-label="Próximo ano">${ic("chevron-right")}</button></div>
        <div class="pop-grade">${ABREV_MES.map((m, i) =>
          `<button data-mes="${i + 1}" class="${st.popAno === st.ano && i + 1 === st.mes ? "sel" : ""}">${m}</button>`).join("")}</div>`;
    }
  }
  document.getElementById("btnPeriodo").onclick = (e) => {
    e.stopPropagation();
    if (!$pop.hidden) return fecharPop();
    st.popAno = st.ano; desenharPop(); $pop.hidden = false;
  };
  $pop.onclick = (e) => {
    e.stopPropagation();
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.nav) { st.popAno += Number(b.dataset.nav); desenharPop(); return; }
    if (b.dataset.mes) { st.mes = Number(b.dataset.mes); st.ano = st.popAno; abrir("mes"); }
    if (b.dataset.ano) { st.ano = Number(b.dataset.ano); abrir("ano"); }
  };
  document.addEventListener("click", fecharPop);

  // ---------------- Login ----------------
  function telaLogin() {
    atualizarTopo();
    document.getElementById("login").innerHTML = `
      <div class="login-cartao">
        <div class="login-topo">
          <svg class="fundo" viewBox="0 0 460 330" preserveAspectRatio="none" aria-hidden="true">
            <defs><linearGradient id="lgLogin" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#0D4A3A"/><stop offset=".6" stop-color="#0E6B4F"/><stop offset="1" stop-color="#0A8A62"/></linearGradient></defs>
            <path d="M0 0H460V250C390 250 330 300 230 300S60 245 0 290Z" fill="url(#lgLogin)"/>
            <path d="M460 170C400 210 360 250 300 270L460 260Z" fill="#14936A" opacity=".55"/>
          </svg>
          <div class="conteudo-topo">
            <span class="carteira">${ic("wallet")}
              <svg class="brilho" width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"><path d="M9 14 6 5M17 17 25 9M19 27h9"/></svg></span>
            <h1>Minhas Despesas</h1>
            <svg class="risco" viewBox="0 0 120 12"><path d="M4 9C40 2 80 2 116 6" stroke="#2BD38F" stroke-width="4" fill="none" stroke-linecap="round"/></svg>
          </div>
        </div>
        <form class="login-form" id="formLogin">
          <h2>Entrar</h2>
          <p class="sub">Acesse sua conta para gerenciar suas despesas.</p>
          <label class="campo">E-mail
            <span class="entrada">${ic("mail")}<input type="email" name="email" placeholder="E-mail" autocomplete="username" required></span>
          </label>
          <label class="campo">Senha
            <span class="entrada">${ic("lock")}<input type="password" name="senha" placeholder="Senha" autocomplete="current-password" required>
              <button type="button" class="olho" id="btnOlho" aria-label="Mostrar senha">${ic("eye")}</button></span>
          </label>
          <div class="erro" id="erroLogin"></div>
          <button class="btn btn-primario" type="submit">Entrar</button>
        </form>
      </div>`;
    const f = document.getElementById("formLogin");
    document.getElementById("btnOlho").onclick = (e) => {
      const ver = f.senha.type === "password";
      f.senha.type = ver ? "text" : "password";
      e.currentTarget.innerHTML = ic(ver ? "eye-off" : "eye");
    };
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const btn = f.querySelector("button[type=submit]");
      btn.disabled = true;
      const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.senha.value });
      btn.disabled = false;
      if (error) document.getElementById("erroLogin").textContent =
        error.message.includes("Invalid") ? "E-mail ou senha incorretos." : error.message;
    };
  }

  // ---------------- Tela do mês ----------------
  function telaMes() {
    const t = totaisDe(st.lancs);
    const porFixa = new Map(st.lancs.filter((l) => l.tipo === "fixa" && l.fixa_id).map((l) => [l.fixa_id, l]));
    const fixasMes = st.fixas.filter((f) => f.ativo || porFixa.has(f.id));
    const fixasSemCadastro = st.lancs.filter((l) => l.tipo === "fixa" && !st.fixas.some((f) => f.id === l.fixa_id));
    const variaveis = st.lancs.filter((l) => l.tipo === "variavel");
    const receitas = st.lancs.filter((l) => l.tipo === "receita");
    const guardados = st.lancs.filter((l) => l.tipo === "guardado");

    let dica = "";
    if (ehMesAtual() && t.sobra > 0) {
      const faltam = diasNoMes(st.ano, st.mes) - hoje.getDate() + 1;
      dica = `${brl(t.sobra / faltam)} por dia · ${faltam} ${faltam === 1 ? "dia restante" : "dias restantes"}`;
    } else if (t.sobra < 0) dica = "Gastou mais do que entrou neste mês";
    else if (!t.receita) dica = "Lance o salário em “Entrada” para ver quanto sobra";
    else dica = "Mês fechado";

    const descricoes = [...new Set(st.lancs.filter((l) => l.tipo !== "fixa").map((l) => l.descricao))].slice(0, 50);
    const diaPadrao = ehMesAtual() ? hoje.getDate() : 1;

    $app.innerHTML = `
      <section class="hero hero-mes">
        ${ONDA}
        <div class="hero-icone">${ic("wallet")}</div>
        <div class="hero-divisor"></div>
        <div class="hero-texto">
          <div class="hero-rotulo">Sobra para passar o mês</div>
          <div class="hero-valor ${t.sobra < 0 ? "negativo" : ""}">${brl(t.sobra)}</div>
          <div class="hero-dica">${esc(dica)}</div>
        </div>
      </section>

      <section class="stats">
        <div class="stat verde">${ic("arrow-down")}<div><small>Entradas</small><b>${brl(t.receita)}</b>${delta(t, "receita", true)}</div></div>
        <div class="stat coral">${ic("credit-card")}<div><small>Despesas fixas</small><b>${brl(t.fixa)}</b>${delta(t, "fixa", false)}</div></div>
        <div class="stat coral">${ic("shopping-cart")}<div><small>Gastos variáveis</small><b>${brl(t.variavel)}</b>${delta(t, "variavel", false)}</div></div>
        <div class="stat verde">${ic("piggy-bank")}<div><small>Guardado</small><b>${brl(t.guardado)}</b>${delta(t, "guardado", true)}</div></div>
      </section>

      <section class="cartao novo">
        <h2>Novo lançamento</h2>
        <form class="novo-linha" id="formRapido" autocomplete="off">
          <div class="tipos" id="tiposRapido">
            <button type="button" data-tipo="variavel">${ic("shopping-cart")}Gasto</button>
            <button type="button" data-tipo="receita">${ic("arrow-down")}Entrada</button>
            <button type="button" data-tipo="guardado">${ic("piggy-bank")}Guardei</button>
          </div>
          <div class="campos">
            <label class="c-desc">Descrição<input name="descricao" list="sugestoes" required maxlength="80"></label>
            <label><span id="rotValor">Valor</span><input name="valor" inputmode="decimal" placeholder="R$ 0,00" required></label>
            <label>Data<input name="data" type="date" value="${iso(st.ano, st.mes, diaPadrao)}"
                   min="${inicioMes(st.ano, st.mes)}" max="${iso(st.ano, st.mes, diasNoMes(st.ano, st.mes))}" required></label>
            <label class="c-parc">Parcelas<select name="parcelas">${Array.from({ length: 24 }, (_, i) =>
              `<option value="${i + 1}">${i + 1}x</option>`).join("")}</select></label>
            <div class="c-btn"><button class="btn btn-primario" type="submit">Adicionar</button></div>
          </div>
          <datalist id="sugestoes">${descricoes.map((d) => `<option value="${esc(d)}">`).join("")}</datalist>
        </form>
        <p class="nota" id="dicaParcelas" hidden></p>
      </section>

      ${cartaoCategorias("Para onde foi o dinheiro", variaveis)}

      <div class="grade-2">
        <section class="cartao">
          <h2 class="cartao-titulo">${ic("credit-card")}Despesas fixas
            <button class="btn-icone" id="btnEditarFixas" title="Gerenciar despesas fixas" style="margin-left:auto">${ic("pencil")}</button></h2>
          <div id="listaFixas">
            ${fixasMes.map((f) => {
              const l = porFixa.get(f.id);
              if (f.ativo && ehPct(f) && mesAutomatico())
                return `<div class="linha-item">${ic(iconeDe(f.nome, "fixa"))}
                  <span class="nome">${esc(f.nome)}<small>automático · ${fmtPct(f.percentual)} das entradas</small></span>
                  <span class="pill-valor auto" title="Calculado sozinho a partir das entradas do mês"><span>${brl(l ? l.valor : 0)}</span>${ic("percent")}</span>
                </div>`;
              return `<div class="linha-item ${f.ativo ? "" : "inativa"}">${ic(iconeDe(f.nome, "fixa"))}
                <span class="nome">${esc(f.nome)}${f.ativo ? "" : "<small>excluída</small>"}</span>
                <label class="pill-valor"><input data-fixa="${f.id}" inputmode="decimal"
                  placeholder="${f.valor_padrao !== null ? brl(f.valor_padrao) : "R$ 0,00"}"
                  value="${l ? brl(l.valor) : ""}" aria-label="Valor de ${esc(f.nome)}">${ic("pencil")}</label>
              </div>`;
            }).join("")}
            ${fixasSemCadastro.map((l) => `<div class="linha-item inativa">${ic("receipt")}<span class="nome">${esc(l.descricao)}</span>
              <span class="pill-valor"><span>${brl(l.valor)}</span></span></div>`).join("")}
          </div>
          ${fixasMes.length ? "" : `<p class="vazio">Nenhuma despesa fixa. Cadastre em Ajustes.</p>`}
          <button class="link" id="btnPreencher">Preencher vazias com o mês anterior / valor padrão</button>
        </section>
        ${secaoLista("Gastos variáveis", "shopping-cart", variaveis, t.variavel, "Nenhum gasto variável ainda.", "variavel")}
        ${secaoLista("Entradas", "arrow-down", receitas, t.receita, "Nenhuma entrada. Lance o salário em “Entrada”.", "receita")}
        ${secaoLista("Guardado", "piggy-bank", guardados, t.guardado, "Nada guardado neste mês ainda.", "guardado")}
      </div>
    `;

    const placeholders = { variavel: "Ex.: Farmácia", receita: "Ex.: Salário, comissão", guardado: "Ex.: Casa, aposentadoria" };
    const form = document.getElementById("formRapido");
    const dicaParc = document.getElementById("dicaParcelas");
    const atualizarParcelas = () => {
      const n = st.tipoRapido === "variavel" ? Number(form.parcelas.value) : 1;
      document.getElementById("rotValor").textContent = n > 1 ? "Valor da parcela" : "Valor";
      const v = lerValor(form.valor.value);
      dicaParc.hidden = n < 2;
      if (n > 1) dicaParc.textContent = v ? `${n}x de ${brl(v)} = ${brl(v * n)}. Uma parcela por mês, a partir da data escolhida.`
        : `Informe o valor de cada parcela. O app lança uma por mês, a partir da data escolhida.`;
    };
    const marcarTipo = () => {
      document.querySelectorAll("#tiposRapido button").forEach((b) => b.classList.toggle("ativo", b.dataset.tipo === st.tipoRapido));
      form.descricao.placeholder = placeholders[st.tipoRapido];
      const parc = form.querySelector(".c-parc");
      parc.hidden = st.tipoRapido !== "variavel";
      form.querySelector(".campos").classList.toggle("sem-parc", parc.hidden);
      if (parc.hidden) form.parcelas.value = "1";
      atualizarParcelas();
    };
    form.parcelas.onchange = atualizarParcelas;
    form.valor.oninput = atualizarParcelas;
    document.querySelectorAll("#tiposRapido button").forEach((b) =>
      (b.onclick = () => { st.tipoRapido = b.dataset.tipo; marcarTipo(); form.descricao.focus(); }));
    marcarTipo();

    form.onsubmit = async (ev) => {
      ev.preventDefault();
      const valor = lerValor(form.valor.value);
      if (!valor) { aviso("Valor inválido", true); form.valor.focus(); return; }
      const btn = form.querySelector("button[type=submit]"); btn.disabled = true;
      const n = st.tipoRapido === "variavel" ? Number(form.parcelas.value) || 1 : 1;
      const desc = form.descricao.value.trim();
      let linhas;
      if (n > 1) {
        const grupo = crypto.randomUUID();
        const [a0, m0, d0] = form.data.value.split("-").map(Number);
        linhas = Array.from({ length: n }, (_, k) => {
          const mt = m0 - 1 + k, a = a0 + Math.floor(mt / 12), m = (mt % 12) + 1;
          return { tipo: "variavel", descricao: `${desc} (${k + 1}/${n})`, valor, data: iso(a, m, Math.min(d0, diasNoMes(a, m))), grupo };
        });
      } else linhas = [{ tipo: st.tipoRapido, descricao: desc, valor, data: form.data.value }];
      try {
        checar(await sb.from("lancamentos").insert(linhas), "adicionar");
        aviso(n > 1 ? `${n} parcelas lançadas ✓` : "Adicionado ✓");
        const y = window.scrollY;
        await carregarMes(); telaMes(); window.scrollTo(0, y);
        document.querySelector("#formRapido [name=descricao]").focus({ preventScroll: true });
      } catch (e) { btn.disabled = false; }
    };

    document.querySelectorAll("#listaFixas input[data-fixa]").forEach((inp) => {
      inp.onfocus = () => { inp.value = inp.value ? num2(lerValor(inp.value)) : ""; inp.select(); };
      inp.onblur = () => salvarFixaDoMes(inp);
      inp.onkeydown = (e) => { if (e.key === "Enter") inp.blur(); };
    });
    document.getElementById("btnPreencher").onclick = () => preencherFixas(false);
    document.getElementById("btnEditarFixas").onclick = () => abrir("ajustes");
    document.querySelectorAll("[data-novo]").forEach((b) => (b.onclick = () => {
      st.tipoRapido = b.dataset.novo; marcarTipo();
      form.scrollIntoView({ behavior: "smooth", block: "center" }); form.descricao.focus({ preventScroll: true });
    }));
    document.querySelectorAll("[data-lanc]").forEach((li) => (li.onclick = () => editarLanc(li.dataset.lanc)));
  }

  // "▲ 18% vs nov" — subir gasto é ruim; subir entrada/guardado é bom
  function delta(t, campo, subirEhBom) {
    if (!st.prev || !st.prev[campo]) return "";
    const p = st.prev[campo], d = (t[campo] - p) / p;
    if (Math.abs(d) < 0.005) return `<em class="delta neutro">= ${st.prev.nome}</em>`;
    const classe = (d > 0) === subirEhBom ? "bom" : "ruim";
    return `<em class="delta ${classe}">${d > 0 ? "▲" : "▼"} ${Math.abs(Math.round(d * 100))}% vs ${st.prev.nome}</em>`;
  }

  function secaoLista(titulo, icone, itens, total, vazio, tipo) {
    return `<section class="cartao">
      <h2 class="cartao-titulo">${ic(icone)}${titulo}<span class="total">${brl(total)}</span>
        <button class="btn-icone" data-novo="${tipo}" title="Adicionar em ${titulo}">${ic("plus")}</button></h2>
      ${itens.length ? itens.map((l) => `
        <div class="linha-item clicavel" data-lanc="${l.id}">${ic(iconeDe(l.descricao, l.tipo))}
          <span class="nome">${esc(l.descricao)}<small>${l.data.slice(8, 10)}/${l.data.slice(5, 7)}</small></span>
          <span class="pill-valor"><span>${brl(l.valor)}</span>${ic("pencil")}</span>
        </div>`).join("") : `<p class="vazio">${vazio}</p>`}
    </section>`;
  }

  async function salvarFixaDoMes(inp) {
    const fixa = st.fixas.find((f) => f.id === inp.dataset.fixa);
    const atual = st.lancs.find((l) => l.tipo === "fixa" && l.fixa_id === fixa.id);
    const valor = lerValor(inp.value);
    const antes = atual ? Number(atual.valor) : null;
    if (Number.isNaN(valor)) { aviso("Valor inválido", true); inp.value = atual ? brl(atual.valor) : ""; return; }
    if ((valor || null) === antes) { inp.value = atual ? brl(atual.valor) : ""; return; } // nada mudou
    try {
      if (valor === null || valor === 0) {
        if (atual) checar(await sb.from("lancamentos").delete().eq("id", atual.id), "apagar valor");
      } else if (atual) {
        checar(await sb.from("lancamentos").update({ valor, descricao: fixa.nome }).eq("id", atual.id), "salvar");
      } else {
        checar(await sb.from("lancamentos").insert({
          tipo: "fixa", fixa_id: fixa.id, descricao: fixa.nome, valor, data: inicioMes(st.ano, st.mes),
        }), "salvar");
      }
      const y = window.scrollY;
      await carregarMes(); telaMes(); window.scrollTo(0, y);
      const novo = document.querySelector(`#listaFixas input[data-fixa="${fixa.id}"]`);
      if (novo) { novo.parentElement.classList.add("salvo"); setTimeout(() => novo.parentElement.classList.remove("salvo"), 900); }
    } catch (e) { /* aviso já mostrado */ }
  }

  // Ao abrir o mês atual sem nenhuma fixa lançada, copia sozinho do mês anterior (uma vez por mês)
  async function autoPreencherFixas() {
    const idsPct = new Set(st.fixas.filter(ehPct).map((f) => f.id));
    if (!ehMesAtual() || st.lancs.some((l) => l.tipo === "fixa" && !idsPct.has(l.fixa_id))) return;
    const chave = `fixasAuto:${st.user.id}:${st.ano}-${pad(st.mes)}`;
    try { if (localStorage.getItem(chave)) return; localStorage.setItem(chave, "1"); } catch (e) { /* sem storage: segue */ }
    const n = await preencherFixas(true);
    if (n) { await carregarMes(); aviso(`Despesas fixas copiadas do mês anterior (${n}). Ajuste o que mudou.`); }
  }

  async function preencherFixas(silencioso) {
    if (silencioso !== true) silencioso = false;
    try {
      const aAnt = st.mes === 1 ? st.ano - 1 : st.ano, mAnt = st.mes === 1 ? 12 : st.mes - 1;
      const r = await sb.from("lancamentos").select("fixa_id, valor").eq("tipo", "fixa")
        .gte("data", inicioMes(aAnt, mAnt)).lt("data", inicioMes(st.ano, st.mes));
      checar(r, "ler o mês anterior");
      const anterior = new Map(r.data.map((l) => [l.fixa_id, Number(l.valor)]));
      const jaTem = new Set(st.lancs.filter((l) => l.tipo === "fixa").map((l) => l.fixa_id));
      const novos = st.fixas.filter((f) => f.ativo && !ehPct(f) && !jaTem.has(f.id)).map((f) => {
        const valor = anterior.get(f.id) ?? (f.valor_padrao !== null ? Number(f.valor_padrao) : null);
        return valor ? { tipo: "fixa", fixa_id: f.id, descricao: f.nome, valor, data: inicioMes(st.ano, st.mes) } : null;
      }).filter(Boolean);
      if (!novos.length) { if (!silencioso) aviso("Nada para preencher"); return 0; }
      checar(await sb.from("lancamentos").insert(novos), "preencher");
      if (silencioso) return novos.length;
      aviso(`${novos.length} despesa(s) preenchida(s) ✓`);
      await carregarMes(); telaMes();
      return novos.length;
    } catch (e) { return 0; }
  }

  // ---------------- Editar lançamento ----------------
  const dlg = document.getElementById("dlgEditar");
  const fEd = document.getElementById("formEditar");
  let editando = null;
  async function recarregarTela() {
    const y = window.scrollY;
    if (st.aba === "busca") { st.todos = null; await telaBusca(true); }
    else { await carregarMes(); telaMes(); }
    window.scrollTo(0, y);
  }
  function editarLanc(id) {
    editando = st.lancs.find((l) => l.id === id) || (st.todos || []).find((l) => l.id === id);
    if (!editando) return;
    document.getElementById("btnExcluirGrupo").hidden = !editando.grupo;
    fEd.tipo.value = editando.tipo;
    fEd.descricao.value = editando.descricao;
    fEd.valor.value = num2(editando.valor);
    fEd.data.value = editando.data;
    dlg.showModal();
  }
  document.getElementById("btnCancelarLanc").onclick = () => dlg.close();
  dlg.addEventListener("click", (e) => { // toque fora da janela fecha
    if (e.target !== dlg) return;
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
  });
  fEd.onsubmit = async (ev) => {
    ev.preventDefault();
    const valor = lerValor(fEd.valor.value);
    if (!valor) { aviso("Valor inválido", true); return; }
    try {
      checar(await sb.from("lancamentos").update({
        tipo: fEd.tipo.value, descricao: fEd.descricao.value.trim(), valor, data: fEd.data.value,
      }).eq("id", editando.id), "salvar");
      dlg.close(); aviso("Salvo ✓");
      await recarregarTela();
    } catch (e) { /* aviso já mostrado */ }
  };
  document.getElementById("btnExcluirLanc").onclick = async () => {
    if (!confirm(`Excluir "${editando.descricao}" (${brl(editando.valor)})?`)) return;
    try {
      checar(await sb.from("lancamentos").delete().eq("id", editando.id), "excluir");
      dlg.close(); aviso("Excluído");
      await recarregarTela();
    } catch (e) { /* aviso já mostrado */ }
  };
  document.getElementById("btnExcluirGrupo").onclick = async () => {
    const base = editando.descricao.replace(/\s*\(\d+\/\d+\)$/, "");
    if (!confirm(`Excluir TODAS as parcelas de "${base}" (todos os meses)?`)) return;
    try {
      checar(await sb.from("lancamentos").delete().eq("grupo", editando.grupo), "excluir parcelas");
      dlg.close(); aviso("Parcelas excluídas");
      await recarregarTela();
    } catch (e) { /* aviso já mostrado */ }
  };

  // ---------------- Tela do ano ----------------
  function escalaBonita(max) {
    if (max <= 0) return { topo: 1000, passo: 500 };
    const bruto = max / 7;
    const pot = Math.pow(10, Math.floor(Math.log10(bruto)));
    const passo = [1, 2, 2.5, 5, 10].map((m) => m * pot).find((p) => p >= bruto);
    return { topo: Math.ceil(max / passo) * passo, passo };
  }

  async function telaAno() {
    $app.innerHTML = `<p class="carregando">Carregando ${st.ano}…</p>`;
    const lancs = await buscarTudo("data, tipo, valor, fixa_id, descricao", inicioMes(st.ano, 1), inicioMes(st.ano + 1, 1));
    const variaveisAno = lancs.filter((l) => l.tipo === "variavel");
    const meses = Array.from({ length: 12 }, (_, i) => totaisDe(lancs.filter((l) => Number(l.data.slice(5, 7)) === i + 1)));
    const ano = totaisDe(lancs);
    const comDados = meses.filter((m) => m.receita || m.gastos || m.guardado).length;
    const { topo, passo } = escalaBonita(Math.max(...meses.map((m) => m.gastos + m.guardado)));
    const ticks = []; for (let v = 0; v <= topo + 0.001; v += passo) ticks.push(v);

    const porFixa = {};
    for (const l of lancs.filter((x) => x.tipo === "fixa")) {
      const f = st.fixas.find((x) => x.id === l.fixa_id);
      const nome = f ? f.nome : l.descricao;
      porFixa[nome] = (porFixa[nome] || 0) + Number(l.valor);
    }
    const fixasOrd = Object.entries(porFixa).sort((a, b) => b[1] - a[1]);

    $app.innerHTML = `
      <section class="ano-topo">
        <div class="hero hero-ano">${ONDA}
          <div class="rot">${ic("coins")}Guardado em ${st.ano}</div>
          <div class="valor">${brl(ano.guardado)}</div>
        </div>
        <div class="kpi coral">${ic("tag")}<small>Gastos no ano</small><b>${brl(ano.gastos)}</b></div>
        <div class="kpi verde">${ic("chart-no-axes-column")}<small>Média mensal de gastos</small><b>${brl(comDados ? ano.gastos / comDados : 0)}</b></div>
      </section>

      <section class="cartao">
        <h2 class="cartao-titulo">Mês a mês</h2>
        <div class="grafico">
          <div class="eixo-y">${ticks.map((v) => `<span>${fmtN.format(v)}</span>`).join("")}</div>
          <div class="area">
            ${ticks.slice(1).map((v) => `<div class="grade" style="bottom:${(v / topo) * 100}%"></div>`).join("")}
            <div class="barras">${meses.map((m, i) => `
              <div class="col" data-mes="${i + 1}" title="${NOMES_MES[i]}: ${brl(m.gastos)} gastos, ${brl(m.guardado)} guardado">
                <div class="guard" style="height:${(m.guardado / topo) * 100}%"></div>
                <div class="gasto" style="height:${(m.gastos / topo) * 100}%"></div>
              </div>`).join("")}</div>
          </div>
        </div>
        <div class="eixo-x"><span></span><div>${ABREV_MES.map((m) => `<span>${m}</span>`).join("")}</div></div>
        <div class="legenda"><span><i style="background:var(--coral)"></i>Gastos</span><span><i style="background:#1C6A4B"></i>Guardado</span></div>
      </section>

      <div style="margin-top:18px">${cartaoCategorias(`Para onde foi o dinheiro em ${st.ano}`, variaveisAno)}</div>

      <section class="ano-baixo" style="margin-top:0">
        <div class="cartao tabela-cartao"><div class="tabela-rolagem">
          <table class="tabela">
            <thead><tr><th>Mês</th><th>Entradas</th><th>Gastos</th><th>Guardado</th><th>Sobra</th></tr></thead>
            <tbody>
              ${meses.map((m, i) => `<tr class="clicavel" data-mes="${i + 1}">
                <td>${ABREV_MES[i]}</td><td>${brl(m.receita)}</td><td>${brl(m.gastos)}</td>
                <td>${brl(m.guardado)}</td><td class="${m.sobra < 0 ? "neg" : ""}">${brl(m.sobra)}</td></tr>`).join("")}
              <tr class="total"><td>Total</td><td>${brl(ano.receita)}</td><td>${brl(ano.gastos)}</td>
                <td>${brl(ano.guardado)}</td><td class="${ano.sobra < 0 ? "neg" : ""}">${brl(ano.sobra)}</td></tr>
            </tbody>
          </table></div>
        </div>
        <div class="cartao cartao-faixa">
          <div class="faixa">${ic("calendar")}Despesas fixas no ano</div>
          <div class="faixa-corpo">
            ${fixasOrd.length ? fixasOrd.map(([n, v]) =>
              `<div class="linha-item">${ic(iconeDe(n, "fixa"))}<span class="nome">${esc(n)}</span><b>${brl(v)}</b></div>`).join("")
              : `<p class="vazio">Nenhuma.</p>`}
            <p class="nota">Gastos variáveis no ano: <b>${brl(ano.variavel)}</b> · Total fixas: <b>${brl(ano.fixa)}</b></p>
          </div>
        </div>
      </section>`;

    document.querySelectorAll("[data-mes]").forEach((el) => (el.onclick = () => { st.mes = Number(el.dataset.mes); abrir("mes"); }));
  }

  // ---------------- Busca ----------------
  async function telaBusca(manterFoco) {
    if (!st.todos) {
      if (!manterFoco) $app.innerHTML = `<p class="carregando">Carregando lançamentos…</p>`;
      st.todos = (await buscarTudo("id, data, tipo, descricao, valor, fixa_id, grupo")).reverse();
    }
    const anos = [...new Set(st.todos.map((l) => l.data.slice(0, 4)))].sort().reverse();
    const b = st.busca;
    $app.innerHTML = `
      <section class="cartao">
        <div class="busca-filtros">
          <label class="entrada bf-texto">${ic("search")}<input id="bTexto" placeholder="Ex.: açaí, gasolina, presente…" value="${esc(b.texto)}" autocomplete="off"></label>
          <select id="bAno"><option value="">Todos os anos</option>${anos.map((a) => `<option ${a === b.ano ? "selected" : ""}>${a}</option>`).join("")}</select>
          <select id="bTipo">
            <option value="">Todos os tipos</option>
            <option value="variavel" ${b.tipo === "variavel" ? "selected" : ""}>Gastos variáveis</option>
            <option value="fixa" ${b.tipo === "fixa" ? "selected" : ""}>Despesas fixas</option>
            <option value="receita" ${b.tipo === "receita" ? "selected" : ""}>Entradas</option>
            <option value="guardado" ${b.tipo === "guardado" ? "selected" : ""}>Guardado</option>
          </select>
        </div>
        <div id="bResultado"></div>
      </section>`;
    const tx = document.getElementById("bTexto");
    let timer;
    tx.oninput = () => { clearTimeout(timer); timer = setTimeout(() => { b.texto = tx.value; desenharBusca(); }, 150); };
    document.getElementById("bAno").onchange = (e) => { b.ano = e.target.value; desenharBusca(); };
    document.getElementById("bTipo").onchange = (e) => { b.tipo = e.target.value; desenharBusca(); };
    desenharBusca();
    tx.focus(); tx.setSelectionRange(tx.value.length, tx.value.length);
  }

  function desenharBusca() {
    const b = st.busca, termo = Importador.norm(b.texto);
    const el = document.getElementById("bResultado");
    if (!termo && !b.ano && !b.tipo) {
      el.innerHTML = `<p class="nota">Digite parte da descrição ou escolha um ano/tipo. A busca ignora acentos: “acai” acha “Açaí”.</p>`;
      return;
    }
    const achados = st.todos.filter((l) =>
      (!termo || Importador.norm(l.descricao).includes(termo)) && (!b.ano || l.data.startsWith(b.ano)) && (!b.tipo || l.tipo === b.tipo));
    const total = achados.reduce((s, l) => s + Number(l.valor), 0);
    const porAno = {};
    for (const l of achados) porAno[l.data.slice(0, 4)] = (porAno[l.data.slice(0, 4)] || 0) + Number(l.valor);
    const mostrar = achados.slice(0, 300);
    el.innerHTML = `
      <div class="busca-resumo"><b>${achados.length} lançamento${achados.length === 1 ? "" : "s"} · ${brl(total)}</b>
        ${Object.keys(porAno).length > 1 ? Object.keys(porAno).sort().reverse().map((a) => `<span class="chip">${a}: ${brl(porAno[a])}</span>`).join("") : ""}</div>
      ${mostrar.map((l) => `
        <div class="linha-item clicavel" data-lanc="${l.id}">${ic(iconeDe(l.descricao, l.tipo))}
          <span class="nome">${esc(l.descricao)}<small>${l.data.slice(8, 10)}/${l.data.slice(5, 7)}/${l.data.slice(0, 4)} · ${
            { fixa: "Fixa", variavel: "Gasto", receita: "Entrada", guardado: "Guardado" }[l.tipo]}</small></span>
          <span class="pill-valor"><span>${brl(l.valor)}</span>${ic("pencil")}</span>
        </div>`).join("")}
      ${achados.length > 300 ? `<p class="nota">Mostrando os 300 mais recentes. Refine a busca para ver o resto.</p>` : ""}
      ${!achados.length ? `<p class="vazio">Nada encontrado.</p>` : ""}`;
    el.querySelectorAll("[data-lanc]").forEach((li) => (li.onclick = () => editarLanc(li.dataset.lanc)));
  }

  // ---------------- Ajustes ----------------
  function telaAjustes() {
    const ativas = st.fixas.filter((f) => f.ativo).sort((a, b) => a.ordem - b.ordem);
    const arquivadas = st.fixas.filter((f) => !f.ativo);
    $app.innerHTML = `<div class="ajustes">
      <section class="cartao">
        <h2 class="cartao-titulo">${ic("calendar")}Despesas fixas</h2>
        <div id="cfgFixas">
          ${ativas.map((f) => `
            <div class="cfg-linha" data-id="${f.id}">
              <span class="grip" title="Arraste para reordenar">${ic("grip-vertical")}</span>
              ${ic(iconeDe(f.nome, "fixa"))}
              <input class="cfg-nome" value="${esc(f.nome)}" maxlength="40" aria-label="Nome">
              <input class="cfg-padrao" value="${ehPct(f) ? fmtPct(f.percentual) : f.valor_padrao !== null ? brl(f.valor_padrao) : ""}" placeholder="—" aria-label="Valor padrão ou porcentagem">
              <button class="lixo" title="Excluir">${ic("trash-2")}</button>
            </div>`).join("")}
        </div>
        <form class="nova-fixa" id="formNovaFixa" hidden>
          <input name="nome" placeholder="Nome da despesa" required maxlength="40">
          <input name="padrao" placeholder="R$ ou %">
          <button class="btn btn-primario" type="submit">Salvar</button>
        </form>
        <button class="btn btn-nova" id="btnNovaFixa">${ic("plus")}Nova despesa fixa</button>
        <p class="nota">Toque no nome ou no valor para editar. Valor em reais (ex.: 50) é o padrão usado em “Preencher”. Valor em porcentagem (ex.: 10%) é calculado sozinho sobre as entradas do mês, do mês atual em diante. Ao excluir, os meses antigos continuam com o que já tinham.</p>
        ${arquivadas.length ? `<p class="nota">Excluídas: ${arquivadas.map((f) => `<button class="link" style="padding:0" data-reativar="${f.id}">${esc(f.nome)} (restaurar)</button>`).join(" · ")}</p>` : ""}
      </section>

      <section class="cartao" style="margin-top:12px">
        <h2 class="cartao-titulo">${ic("sun")}Aparência</h2>
        <div class="tema-op" id="temaOp">
          <button data-tema="auto">${ic("monitor")}Automático</button>
          <button data-tema="claro">${ic("sun")}Claro</button>
          <button data-tema="escuro">${ic("moon")}Escuro</button>
        </div>
      </section>

      <button class="opcao" id="btnImportar"><span class="bolha">${ic("file-spreadsheet")}</span>
        <span class="txt"><b>Importar planilha</b><small>Selecionar arquivo .xlsx</small></span>${ic("chevron-right")}</button>
      <div id="resImport" class="importar-res"></div>
      <button class="opcao" id="btnExportar"><span class="bolha">${ic("cloud-download")}</span>
        <span class="txt"><b>Backup</b><small>Baixar tudo em Excel</small></span>${ic("chevron-right")}</button>
      <section class="cartao limpeza">
        <h2 class="cartao-titulo">${ic("layers")}Espaço do banco</h2>
        <div id="usoBanco" class="uso"><p class="nota" style="margin:0">Calculando…</p></div>
        <h3 class="sub-titulo">${ic("trash-2")}Liberar espaço</h3>
        <p>Exclui todos os lançamentos de um ano inteiro (fixas, gastos, entradas e guardado). As despesas fixas cadastradas continuam.</p>
        <div class="limpeza-linha">
          <select id="anoExcluir" aria-label="Ano para excluir"><option value="">Carregando anos…</option></select>
          <button class="btn btn-perigo" id="btnExcluirAno" disabled>${ic("trash-2")}Excluir ano</button>
        </div>
      </section>
      <button class="opcao" id="btnConta"><span class="bolha">${ic("user")}</span>
        <span class="txt"><b>Conta</b><small>${esc(st.user.email)}</small></span>${ic("chevron-right")}</button>
      <button class="opcao sair" id="btnSair"><span class="bolha">${ic("log-out")}</span>
        <span class="txt"><b>Sair</b></span>${ic("chevron-right")}</button>
    </div>`;

    document.querySelectorAll(".cfg-linha").forEach((linha) => {
      const id = linha.dataset.id;
      const f = st.fixas.find((x) => x.id === id);
      const nomeInp = linha.querySelector(".cfg-nome"), padInp = linha.querySelector(".cfg-padrao");
      nomeInp.onchange = async () => {
        const nome = nomeInp.value.trim();
        if (!nome) { nomeInp.value = f.nome; return; }
        await atualizarFixa(id, { nome }, "Nome salvo ✓");
      };
      const mostrar = () => (padInp.value = ehPct(f) ? fmtPct(f.percentual) : f.valor_padrao !== null ? brl(f.valor_padrao) : "");
      padInp.onfocus = () => { padInp.value = ehPct(f) ? fmtPct(f.percentual) : f.valor_padrao !== null ? num2(f.valor_padrao) : ""; padInp.select(); };
      padInp.onblur = async () => {
        const v = lerPadrao(padInp.value);
        if (!v) { aviso("Use um valor (ex.: 50) ou uma porcentagem (ex.: 10%)", true); mostrar(); return; }
        const igual = (v.percentual ?? null) === (ehPct(f) ? Number(f.percentual) : null) &&
          (v.valor_padrao ?? null) === (f.valor_padrao !== null ? Number(f.valor_padrao) : null);
        if (igual) { mostrar(); return; }
        await atualizarFixa(id, v, v.percentual ? `${f.nome}: ${fmtPct(v.percentual)} das entradas ✓` : "Valor salvo ✓");
      };
      [nomeInp, padInp].forEach((i) => (i.onkeydown = (e) => { if (e.key === "Enter") i.blur(); }));
      linha.querySelector(".lixo").onclick = async () => {
        if (!confirm(`Excluir "${f.nome}" das despesas fixas?\nOs meses antigos continuam com os valores já lançados.`)) return;
        await atualizarFixa(id, { ativo: false }, "Excluída");
      };
      ativarArraste(linha);
    });
    document.querySelectorAll("[data-reativar]").forEach((b) => (b.onclick = () =>
      atualizarFixa(b.dataset.reativar, { ativo: true, ordem: ativas.length }, "Restaurada ✓")));

    const formNova = document.getElementById("formNovaFixa");
    document.getElementById("btnNovaFixa").onclick = () => { formNova.hidden = !formNova.hidden; if (!formNova.hidden) formNova.nome.focus(); };
    formNova.onsubmit = async (ev) => {
      ev.preventDefault();
      const padrao = lerPadrao(formNova.padrao.value);
      if (!padrao) { aviso("Use um valor (ex.: 50) ou uma porcentagem (ex.: 3%)", true); return; }
      try {
        checar(await sb.from("despesas_fixas").insert({ nome: formNova.nome.value.trim(), ...padrao, ordem: ativas.length }), "criar");
        aviso("Despesa fixa criada ✓");
        await carregarFixas(); telaAjustes();
      } catch (e) { /* aviso já mostrado */ }
    };

    const arq = document.getElementById("arqPlanilha");
    document.getElementById("btnImportar").onclick = () => { arq.value = ""; arq.click(); };
    arq.onchange = () => arq.files[0] && prepararImportacao(arq.files[0]);
    document.getElementById("btnExportar").onclick = exportar;
    document.getElementById("btnConta").onclick = () => aviso(`Conectado como ${st.user.email}`);
    carregarAnosParaExcluir();
    const temaAtual = () => { try { return localStorage.getItem("tema") || "auto"; } catch (e) { return "auto"; } };
    const marcarTema = () => document.querySelectorAll("#temaOp button").forEach((b) => b.classList.toggle("ativo", b.dataset.tema === temaAtual()));
    document.querySelectorAll("#temaOp button").forEach((b) => (b.onclick = () => {
      const t = b.dataset.tema;
      try { t === "auto" ? localStorage.removeItem("tema") : localStorage.setItem("tema", t); } catch (e) { /* ignora */ }
      if (t === "auto") delete document.documentElement.dataset.tema; else document.documentElement.dataset.tema = t;
      marcarTema();
    }));
    marcarTema();
    document.getElementById("btnSair").onclick = () => sb.auth.signOut();
  }

  // Arrastar pela "alça" para reordenar (mouse e toque)
  function ativarArraste(linha) {
    const alca = linha.querySelector(".grip");
    alca.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const lista = linha.parentElement;
      const y0 = e.clientY;
      linha.classList.add("arrastando");
      alca.setPointerCapture(e.pointerId);
      const mover = (ev) => {
        linha.style.transform = `translateY(${ev.clientY - y0}px)`;
        const irmaos = [...lista.children].filter((x) => x !== linha);
        const meio = ev.clientY;
        let antesDe = null;
        for (const s of irmaos) { const r = s.getBoundingClientRect(); if (meio < r.top + r.height / 2) { antesDe = s; break; } }
        linha.dataset.alvo = antesDe ? antesDe.dataset.id : "";
      };
      const soltar = async () => {
        alca.removeEventListener("pointermove", mover);
        alca.removeEventListener("pointerup", soltar);
        alca.removeEventListener("pointercancel", soltar);
        linha.classList.remove("arrastando"); linha.style.transform = "";
        if (linha.dataset.alvo === undefined) return;
        const alvo = linha.dataset.alvo; delete linha.dataset.alvo;
        const ids = [...lista.children].map((x) => x.dataset.id).filter((x) => x !== linha.dataset.id);
        const pos = alvo ? ids.indexOf(alvo) : ids.length;
        ids.splice(pos, 0, linha.dataset.id);
        const antes = st.fixas.filter((f) => f.ativo).sort((a, b) => a.ordem - b.ordem).map((f) => f.id);
        if (ids.join() === antes.join()) return;
        try {
          await Promise.all(ids.map((id, k) => sb.from("despesas_fixas").update({ ordem: k }).eq("id", id).then((r) => checar(r, "ordenar"))));
          await carregarFixas(); telaAjustes(); aviso("Ordem salva ✓");
        } catch (err) { /* aviso já mostrado */ }
      };
      alca.addEventListener("pointermove", mover);
      alca.addEventListener("pointerup", soltar);
      alca.addEventListener("pointercancel", soltar);
    });
  }

  // ---------------- Liberar espaço (excluir um ano) ----------------
  async function carregarAnosParaExcluir() {
    const sel = document.getElementById("anoExcluir"), btn = document.getElementById("btnExcluirAno");
    let datas;
    try { datas = await buscarTudo("data"); } catch (e) { sel.innerHTML = `<option value="">Não consegui carregar</option>`; return; }
    const cont = {};
    for (const l of datas) { const a = l.data.slice(0, 4); cont[a] = (cont[a] || 0) + 1; }
    const anos = Object.keys(cont).sort();
    if (!document.body.contains(sel)) return; // saiu da tela
    mostrarUso(datas.length, anos.length);
    if (!anos.length) { sel.innerHTML = `<option value="">Nenhum lançamento</option>`; return; }
    sel.innerHTML = `<option value="">Escolha o ano…</option>` +
      anos.map((a) => `<option value="${a}">${a} — ${cont[a]} lançamento${cont[a] > 1 ? "s" : ""}</option>`).join("");
    sel.onchange = () => (btn.disabled = !sel.value);
    btn.onclick = () => confirmarExclusaoAno(Number(sel.value), cont[sel.value]);
  }

  // Uso do banco x limite do plano grátis (500 MB)
  const LIMITE_BANCO = 500 * 1024 * 1024;
  const mb = (b) => (b / 1048576).toLocaleString("pt-BR", { minimumFractionDigits: b < 10485760 ? 2 : 1, maximumFractionDigits: b < 10485760 ? 2 : 1 }) + " MB";
  async function mostrarUso(qtdLanc, qtdAnos) {
    const el = document.getElementById("usoBanco");
    const r = await sb.rpc("uso_banco");
    if (!document.body.contains(el)) return;
    if (r.error || !r.data) { el.innerHTML = `<p class="nota" style="margin:0">Não consegui ler o uso do banco agora.</p>`; return; }
    const u = r.data, pct = (u.banco / LIMITE_BANCO) * 100;
    const seus = u.lancamentos + u.fixas;
    const livre = Math.max(0, LIMITE_BANCO - u.banco);
    const porAno = qtdAnos && qtdLanc ? (u.lancamentos / qtdLanc) * (qtdLanc / qtdAnos) : 0;
    const anosCabem = porAno ? Math.floor(livre / porAno) : null;
    const nivel = pct >= 90 ? "alto" : pct >= 70 ? "medio" : "ok";
    el.innerHTML = `
      <div class="uso-topo"><b>${mb(u.banco)}</b><span>de 500 MB · ${pct.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%</span></div>
      <div class="uso-barra ${nivel}"><div style="width:${Math.max(0.6, Math.min(100, pct))}%"></div></div>
      <p class="nota">Seus lançamentos e despesas fixas ocupam <b>${mb(seus)}</b>. O resto é a estrutura do próprio Supabase (login e sistema).
        ${anosCabem !== null ? `No seu ritmo atual, ainda cabem <b>${anosCabem > 1000 ? "mais de 1.000 anos" : "uns " + anosCabem.toLocaleString("pt-BR") + " anos"}</b> de lançamentos.` : ""}
        ${pct >= 80 ? `<br><b style="color:var(--coral-forte)">Perto do limite: ao passar de 500 MB o banco fica só para leitura.</b>` : ""}</p>`;
  }

  const dlgCf = document.getElementById("dlgConfirma");
  const fCf = document.getElementById("formConfirma");
  let anoParaExcluir = null;
  function confirmarExclusaoAno(ano, qtd) {
    if (!ano) return;
    anoParaExcluir = ano;
    document.getElementById("cfAno").textContent = ano;
    document.getElementById("cfAno2").textContent = ano;
    document.getElementById("cfTexto").textContent =
      `Isso apaga os ${qtd} lançamentos de ${ano} para sempre: despesas fixas do mês, gastos, entradas e guardado. Não dá para desfazer.`;
    fCf.confirmaAno.value = "";
    document.getElementById("btnConfirmaExcluir").disabled = true;
    dlgCf.showModal();
    fCf.confirmaAno.focus();
  }
  fCf.confirmaAno.oninput = () =>
    (document.getElementById("btnConfirmaExcluir").disabled = fCf.confirmaAno.value.trim() !== String(anoParaExcluir));
  document.getElementById("btnCancelaExcluir").onclick = () => dlgCf.close();
  document.getElementById("btnBackupAntes").onclick = exportar;
  fCf.onsubmit = async (ev) => {
    ev.preventDefault();
    if (fCf.confirmaAno.value.trim() !== String(anoParaExcluir)) return;
    const btn = document.getElementById("btnConfirmaExcluir");
    btn.disabled = true;
    try {
      checar(await sb.from("lancamentos").delete()
        .gte("data", inicioMes(anoParaExcluir, 1)).lt("data", inicioMes(anoParaExcluir + 1, 1)), "excluir o ano");
      const sobrou = await buscarTudo("data", inicioMes(anoParaExcluir, 1), inicioMes(anoParaExcluir + 1, 1));
      dlgCf.close();
      aviso(sobrou.length ? `Restaram ${sobrou.length} lançamentos de ${anoParaExcluir}. Tente de novo.` : `${anoParaExcluir} excluído ✓`, !!sobrou.length);
      telaAjustes();
    } catch (e) { btn.disabled = false; }
  };

  async function atualizarFixa(id, campos, msg) {
    try {
      checar(await sb.from("despesas_fixas").update(campos).eq("id", id), "salvar");
      if ("nome" in campos)
        checar(await sb.from("lancamentos").update({ descricao: campos.nome }).eq("fixa_id", id), "renomear lançamentos");
      aviso(msg);
      await carregarFixas(); telaAjustes();
    } catch (e) { /* aviso já mostrado */ }
  }

  // ---------------- Importar planilha ----------------
  async function prepararImportacao(arquivo) {
    const res = document.getElementById("resImport");
    if (!window.XLSX) { res.textContent = "Leitor de planilha ainda carregando, tente de novo em instantes."; return; }
    res.textContent = "Lendo a planilha…";
    let lido;
    try {
      const wb = XLSX.read(await arquivo.arrayBuffer(), { type: "array", cellFormula: true });
      lido = Importador.lerPlanilha(wb, XLSX);
    } catch (e) { res.textContent = "Não consegui ler esse arquivo: " + e.message; return; }

    let existentes;
    try { existentes = new Set((await buscarTudo("data")).map((l) => l.data.slice(0, 7))); }
    catch (e) { res.textContent = "Não consegui consultar o banco. Tente de novo."; return; }
    const filtrar = (arr) => arr.filter((l) => !existentes.has(l.data.slice(0, 7)));
    const novos = filtrar(lido.lancamentos);
    const extras = filtrar(lido.ganhosFora || []);
    const mesesNovos = new Set(novos.map((l) => l.data.slice(0, 7)));
    const mesesPulados = new Set(lido.lancamentos.map((l) => l.data.slice(0, 7)).filter((m) => existentes.has(m)));

    res.innerHTML = `<div class="cartao" style="margin-top:12px">
      <p style="margin-top:0"><b>${novos.length}</b> lançamentos em <b>${mesesNovos.size}</b> meses prontos para importar.</p>
      ${mesesPulados.size ? `<p class="nota">${mesesPulados.size} mês(es) já existem no app e serão pulados.</p>` : ""}
      ${lido.avisos.length ? `<ul class="nota">${lido.avisos.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>` : ""}
      ${extras.length ? `<label class="check"><input type="checkbox" id="chkExtras">
        Importar também esses ganhos extras (o “sobra” desses meses vai ficar diferente da planilha)</label>` : ""}
      <button class="btn btn-primario" id="btnConfirmaImport" ${novos.length ? "" : "disabled"}>Importar</button>
      <p class="nota" id="progImport"></p></div>`;

    document.getElementById("btnConfirmaImport").onclick = async (ev) => {
      ev.target.disabled = true;
      const lista = novos.concat(document.getElementById("chkExtras")?.checked ? extras : []);
      try {
        await gravarImportacao(lista, (msg) => (document.getElementById("progImport").textContent = msg));
        res.innerHTML = `<div class="cartao" style="margin-top:12px">✓ Importação concluída: ${lista.length} lançamentos.</div>`;
        aviso("Planilha importada ✓");
        await carregarFixas();
      } catch (e) { res.insertAdjacentHTML("beforeend", `<p class="erro">Parou no meio: ${esc(e.message)}. Rode de novo que ele continua dos meses que faltaram.</p>`); }
    };
  }

  async function gravarImportacao(lista, progresso) {
    const chave = (s) => Importador.norm(s);
    const mapa = new Map(st.fixas.map((f) => [chave(f.nome), f.id]));
    const faltam = [...new Set(lista.filter((l) => l.fixaNome && !mapa.has(chave(l.fixaNome))).map((l) => l.fixaNome))];
    if (faltam.length) {
      const r = await sb.from("despesas_fixas").insert(faltam.map((nome, i) => ({ nome, ordem: st.fixas.length + i }))).select();
      checar(r, "criar despesas fixas");
      r.data.forEach((f) => mapa.set(chave(f.nome), f.id));
    }
    const porMes = {};
    for (const l of lista) (porMes[l.data.slice(0, 7)] ||= []).push(l);
    const meses = Object.keys(porMes).sort();
    for (let i = 0; i < meses.length; i++) {
      progresso(`Gravando ${meses[i]} (${i + 1}/${meses.length})…`);
      const linhas = porMes[meses[i]].map((l) => ({
        data: l.data, tipo: l.tipo, descricao: l.descricao, valor: l.valor,
        fixa_id: l.fixaNome ? mapa.get(chave(l.fixaNome)) : null,
      }));
      checar(await sb.from("lancamentos").insert(linhas), "importar " + meses[i]);
    }
  }

  // ---------------- Exportar ----------------
  async function exportar() {
    if (!window.XLSX) { aviso("Aguarde um instante e tente de novo", true); return; }
    try {
      const todos = await buscarTudo("data, tipo, descricao, valor");
      const nomesTipo = { fixa: "Fixa", variavel: "Variável", receita: "Entrada", guardado: "Guardado" };
      const linhas = todos.map((l) => ({ Data: l.data, Mês: l.data.slice(0, 7), Tipo: nomesTipo[l.tipo], Descrição: l.descricao, Valor: Number(l.valor) }));
      const porMes = {};
      for (const l of todos) (porMes[l.data.slice(0, 7)] ||= []).push(l);
      const resumo = Object.keys(porMes).sort().map((m) => {
        const t = totaisDe(porMes[m]);
        return { Mês: m, Entradas: t.receita, Fixas: t.fixa, Variáveis: t.variavel, Guardado: t.guardado, Sobra: t.sobra };
      });
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(resumo), "Resumo por mês");
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(linhas), "Lançamentos");
      XLSX.writeFile(wb, `despesas_backup_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (e) { /* aviso já mostrado */ }
  }

  // ---------------- Início ----------------
  async function entrar(user) {
    st.user = user;
    try { await carregarFixas(); } catch (e) { return; }
    await abrir("mes");
  }

  sb.auth.onAuthStateChange((evento, sessao) => {
    const user = sessao?.user || null;
    if (evento === "SIGNED_OUT" || !user) { st.user = null; telaLogin(); return; }
    if (!st.user || st.user.id !== user.id) setTimeout(() => entrar(user), 0);
  });

  // Service worker: procura versão nova ao abrir; quando uma nova assume, recarrega uma vez
  if ("serviceWorker" in navigator) {
    const tinhaControle = !!navigator.serviceWorker.controller;
    let recarregou = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!tinhaControle || recarregou) return;
      recarregou = true; location.reload();
    });
    navigator.serviceWorker.register("sw.js").then((r) => r.update()).catch(() => {});
  }
})();
