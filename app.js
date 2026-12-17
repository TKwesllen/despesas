/* Minhas Despesas - app (HTML + JS puro, dados no Supabase) */
(function () {
  "use strict";

  const FIXAS_INICIAIS = ["Dízimo", "Cartão de crédito", "Academia", "Moto", "Gasolina", "Cabelo", "Celular"];
  const NOMES_MES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
  const ABREV_MES = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];

  const cfg = window.APP_CONFIG || {};
  const $app = document.getElementById("app");

  if (!cfg.SUPABASE_URL || cfg.SUPABASE_URL.includes("COLE-AQUI") || !window.supabase) {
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
    mes: hoje.getMonth() + 1, // 1..12
    fixas: [],                // todas (ativas e arquivadas)
    lancs: [],                // do mês aberto
    tipoRapido: "variavel",
  };

  // ---------------- Utilitários ----------------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const brl = (v) => fmt.format(v || 0);
  const fmtN = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  const curto = (v) => fmtN.format(v || 0); // tabela do ano: sem centavos, cabe no celular
  const num2 = (v) => (v === null || v === undefined || v === "" ? "" : Number(v).toFixed(2).replace(".", ","));
  const soma = (arr) => Math.round(arr.reduce((s, l) => s + Number(l.valor || 0), 0) * 100) / 100;
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (a, m, d) => `${a}-${pad(m)}-${pad(d)}`;
  const inicioMes = (a, m) => iso(a, m, 1);
  const proxMes = (a, m) => (m === 12 ? iso(a + 1, 1, 1) : iso(a, m + 1, 1));
  const diasNoMes = (a, m) => new Date(a, m, 0).getDate();
  const ehMesAtual = () => st.ano === hoje.getFullYear() && st.mes === hoje.getMonth() + 1;

  // Aceita "50", "50,5", "1.234,56", "1234.56"
  function lerValor(txt) {
    let s = String(txt ?? "").trim().replace(/[R$\s]/g, "");
    if (!s) return null;
    if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
    const v = Number(s);
    return isFinite(v) && v >= 0 ? Math.round(v * 100) / 100 : NaN;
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
      const novas = FIXAS_INICIAIS.map((nome, i) => ({ nome, ordem: i }));
      const r2 = await sb.from("despesas_fixas").insert(novas).select();
      checar(r2, "criar despesas fixas");
      st.fixas = r2.data.sort((a, b) => a.ordem - b.ordem);
    }
  }

  async function carregarMes() {
    const r = await sb.from("lancamentos").select("*")
      .gte("data", inicioMes(st.ano, st.mes)).lt("data", proxMes(st.ano, st.mes))
      .order("data", { ascending: false }).order("criado_em", { ascending: false });
    checar(r, "carregar o mês");
    st.lancs = r.data;
  }

  // Busca tudo de um intervalo, paginando (o Supabase devolve no máximo 1000 por vez)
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

  // ---------------- Cabeçalho / navegação ----------------
  function atualizarTopo() {
    const nav = document.getElementById("navPeriodo");
    const rot = document.getElementById("rotuloPeriodo");
    nav.hidden = !st.user || st.aba === "ajustes";
    rot.textContent = st.aba === "ano" ? String(st.ano) : `${NOMES_MES[st.mes - 1]} ${st.ano}`;
    document.getElementById("abas").hidden = !st.user;
    document.querySelectorAll("#abas button").forEach((b) => b.classList.toggle("ativa", b.dataset.aba === st.aba));
    document.getElementById("usuario").textContent = st.user ? st.user.email : "";
  }

  async function mudarPeriodo(delta) {
    if (st.aba === "ano") st.ano += delta;
    else {
      st.mes += delta;
      if (st.mes < 1) { st.mes = 12; st.ano--; }
      if (st.mes > 12) { st.mes = 1; st.ano++; }
    }
    await abrir(st.aba);
  }
  document.getElementById("btnAnterior").onclick = () => mudarPeriodo(-1);
  document.getElementById("btnProximo").onclick = () => mudarPeriodo(1);
  document.querySelectorAll("#abas button").forEach((b) => (b.onclick = () => abrir(b.dataset.aba)));

  async function abrir(aba) {
    st.aba = aba;
    atualizarTopo();
    try {
      if (aba === "mes") { await carregarMes(); telaMes(); }
      else if (aba === "ano") await telaAno();
      else telaAjustes();
    } catch (e) { /* aviso já mostrado */ }
    window.scrollTo(0, 0);
  }

  // ---------------- Login ----------------
  function telaLogin() {
    atualizarTopo();
    $app.innerHTML = `
      <form class="cartao login" id="formLogin">
        <h2>Entrar</h2>
        <label>E-mail <input type="email" name="email" autocomplete="username" required></label>
        <label>Senha <input type="password" name="senha" autocomplete="current-password" required></label>
        <div class="erro" id="erroLogin"></div>
        <button class="primario" type="submit">Entrar</button>
        <p class="nota">O usuário é criado uma vez no painel do Supabase (veja o LEIAME).</p>
      </form>`;
    document.getElementById("formLogin").onsubmit = async (ev) => {
      ev.preventDefault();
      const f = ev.target, btn = f.querySelector("button");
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
    // Mostra as fixas ativas + arquivadas que tenham valor neste mês (para o total bater)
    const fixasMes = st.fixas.filter((f) => f.ativo || porFixa.has(f.id));
    const fixasSemCadastro = st.lancs.filter((l) => l.tipo === "fixa" && !st.fixas.some((f) => f.id === l.fixa_id));
    const variaveis = st.lancs.filter((l) => l.tipo === "variavel");
    const receitas = st.lancs.filter((l) => l.tipo === "receita");
    const guardados = st.lancs.filter((l) => l.tipo === "guardado");

    let dica = "";
    if (ehMesAtual() && t.sobra > 0) {
      const faltam = diasNoMes(st.ano, st.mes) - hoje.getDate() + 1;
      dica = `≈ ${brl(t.sobra / faltam)} por dia nos ${faltam} dia(s) que faltam`;
    } else if (t.sobra < 0) dica = "Gastou mais do que entrou neste mês";
    else if (!t.receita) dica = "Lance o salário em “Entrada” para ver quanto sobra";

    const descricoes = [...new Set(st.lancs.filter((l) => l.tipo !== "fixa").map((l) => l.descricao))].slice(0, 50);
    const diaPadrao = ehMesAtual() ? hoje.getDate() : 1;

    $app.innerHTML = `
      <section class="cartao sobra">
        <div class="rotulo">Sobra para passar o mês</div>
        <div class="valor ${t.sobra < 0 ? "negativo" : ""}">${brl(t.sobra)}</div>
        <div class="dica">${esc(dica)}</div>
        <div class="resumo">
          <div class="r-entrada"><b>${brl(t.receita)}</b><span>Entradas</span></div>
          <div class="r-fixa"><b>${brl(t.fixa)}</b><span>Fixas</span></div>
          <div class="r-var"><b>${brl(t.variavel)}</b><span>Variáveis</span></div>
          <div class="r-guard"><b>${brl(t.guardado)}</b><span>Guardado</span></div>
        </div>
      </section>

      <section class="cartao">
        <div class="tipos" id="tiposRapido">
          <button data-tipo="variavel">Gasto</button>
          <button data-tipo="receita">Entrada</button>
          <button data-tipo="guardado">Guardei</button>
        </div>
        <form class="form-rapido" id="formRapido" autocomplete="off">
          <input name="descricao" list="sugestoes" required maxlength="80">
          <input name="valor" inputmode="decimal" placeholder="R$ 0,00" required>
          <div class="linha2">
            <input name="data" type="date" value="${iso(st.ano, st.mes, diaPadrao)}"
                   min="${inicioMes(st.ano, st.mes)}" max="${iso(st.ano, st.mes, diasNoMes(st.ano, st.mes))}" required>
            <button class="primario" type="submit">Adicionar</button>
          </div>
          <datalist id="sugestoes">${descricoes.map((d) => `<option value="${esc(d)}">`).join("")}</datalist>
        </form>
      </section>

      <section class="cartao">
        <h2>Despesas fixas <small>${brl(t.fixa)}</small></h2>
        <div id="listaFixas">
          ${fixasMes.map((f) => {
            const l = porFixa.get(f.id);
            const padrao = f.valor_padrao !== null ? `padrão ${brl(f.valor_padrao)}` : "";
            return `<div class="fixa-linha ${f.ativo ? "" : "arquivada"}">
              <div class="nome">${esc(f.nome)}${f.ativo ? "" : " (excluída)"}<small>${padrao}</small></div>
              <input data-fixa="${f.id}" inputmode="decimal" placeholder="${f.valor_padrao !== null ? num2(f.valor_padrao) : "0,00"}"
                     value="${l ? num2(l.valor) : ""}" aria-label="Valor de ${esc(f.nome)}">
            </div>`;
          }).join("")}
          ${fixasSemCadastro.map((l) => `<div class="fixa-linha arquivada"><div class="nome">${esc(l.descricao)}</div><b>${brl(l.valor)}</b></div>`).join("")}
        </div>
        ${fixasMes.length ? "" : `<p class="vazio">Nenhuma despesa fixa. Cadastre em Ajustes.</p>`}
        <button class="link" id="btnPreencher">Preencher vazias com o mês anterior / valor padrão</button>
      </section>

      ${secaoLista("Gastos variáveis", variaveis, t.variavel, "Nenhum gasto variável ainda.")}
      ${secaoLista("Entradas", receitas, t.receita, "Nenhuma entrada. Lance o salário acima, em “Entrada”.")}
      ${secaoLista("Guardado", guardados, t.guardado, "Nada guardado neste mês ainda.")}
    `;

    // Tipo do lançamento rápido
    const placeholders = { variavel: "Ex.: Pizza", receita: "Ex.: Salário, comissão", guardado: "Ex.: Casa, aposentadoria" };
    const form = document.getElementById("formRapido");
    const marcarTipo = () => {
      document.querySelectorAll("#tiposRapido button").forEach((b) => b.classList.toggle("ativo", b.dataset.tipo === st.tipoRapido));
      form.descricao.placeholder = placeholders[st.tipoRapido];
    };
    document.querySelectorAll("#tiposRapido button").forEach((b) => (b.onclick = () => { st.tipoRapido = b.dataset.tipo; marcarTipo(); form.descricao.focus(); }));
    marcarTipo();

    form.onsubmit = async (ev) => {
      ev.preventDefault();
      const valor = lerValor(form.valor.value);
      if (!valor) { aviso("Valor inválido", true); form.valor.focus(); return; }
      const btn = form.querySelector("button[type=submit]"); btn.disabled = true;
      try {
        const r = await sb.from("lancamentos").insert({
          tipo: st.tipoRapido, descricao: form.descricao.value.trim(), valor, data: form.data.value,
        });
        checar(r, "adicionar");
        aviso("Adicionado ✓");
        await carregarMes(); telaMes();
        document.querySelector("#formRapido [name=descricao]").focus();
      } catch (e) { btn.disabled = false; }
    };

    // Valores das fixas: salva ao sair do campo
    document.querySelectorAll("#listaFixas input[data-fixa]").forEach((inp) => {
      inp.onchange = () => salvarFixaDoMes(inp);
      inp.onkeydown = (e) => { if (e.key === "Enter") inp.blur(); };
    });
    document.getElementById("btnPreencher").onclick = preencherFixas;

    document.querySelectorAll("[data-lanc]").forEach((li) => (li.onclick = () => editarLanc(li.dataset.lanc)));
  }

  function secaoLista(titulo, itens, total, vazio) {
    return `<section class="cartao">
      <h2>${titulo} <small>${brl(total)}</small></h2>
      ${itens.length ? `<ul class="lista">${itens.map((l) => `
        <li class="clicavel" data-lanc="${l.id}">
          <span class="dia">${l.data.slice(8, 10)}/${l.data.slice(5, 7)}</span>
          <span class="desc">${esc(l.descricao)}</span>
          <span class="val">${brl(l.valor)}</span>
        </li>`).join("")}</ul>` : `<p class="vazio">${vazio}</p>`}
    </section>`;
  }

  async function salvarFixaDoMes(inp) {
    const fixa = st.fixas.find((f) => f.id === inp.dataset.fixa);
    const atual = st.lancs.find((l) => l.tipo === "fixa" && l.fixa_id === fixa.id);
    const valor = lerValor(inp.value);
    if (Number.isNaN(valor)) { aviso("Valor inválido", true); inp.value = atual ? num2(atual.valor) : ""; return; }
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
      await carregarMes(); telaMes();
      const novo = document.querySelector(`#listaFixas input[data-fixa="${fixa.id}"]`);
      if (novo) { novo.classList.add("salvo"); setTimeout(() => novo.classList.remove("salvo"), 900); }
    } catch (e) { /* aviso já mostrado */ }
  }

  async function preencherFixas() {
    try {
      const aAnt = st.mes === 1 ? st.ano - 1 : st.ano, mAnt = st.mes === 1 ? 12 : st.mes - 1;
      const r = await sb.from("lancamentos").select("fixa_id, valor").eq("tipo", "fixa")
        .gte("data", inicioMes(aAnt, mAnt)).lt("data", inicioMes(st.ano, st.mes));
      checar(r, "ler o mês anterior");
      const anterior = new Map(r.data.map((l) => [l.fixa_id, Number(l.valor)]));
      const jaTem = new Set(st.lancs.filter((l) => l.tipo === "fixa").map((l) => l.fixa_id));
      const novos = st.fixas.filter((f) => f.ativo && !jaTem.has(f.id)).map((f) => {
        const valor = anterior.get(f.id) ?? (f.valor_padrao !== null ? Number(f.valor_padrao) : null);
        return valor ? { tipo: "fixa", fixa_id: f.id, descricao: f.nome, valor, data: inicioMes(st.ano, st.mes) } : null;
      }).filter(Boolean);
      if (!novos.length) { aviso("Nada para preencher"); return; }
      checar(await sb.from("lancamentos").insert(novos), "preencher");
      aviso(`${novos.length} despesa(s) preenchida(s) ✓`);
      await carregarMes(); telaMes();
    } catch (e) { /* aviso já mostrado */ }
  }

  // ---------------- Editar lançamento ----------------
  const dlg = document.getElementById("dlgEditar");
  const fEd = document.getElementById("formEditar");
  let editando = null;
  function editarLanc(id) {
    editando = st.lancs.find((l) => l.id === id);
    if (!editando) return;
    fEd.tipo.value = editando.tipo;
    fEd.descricao.value = editando.descricao;
    fEd.valor.value = num2(editando.valor);
    fEd.data.value = editando.data;
    dlg.showModal();
  }
  document.getElementById("btnCancelarLanc").onclick = () => dlg.close();
  fEd.onsubmit = async (ev) => {
    ev.preventDefault();
    const valor = lerValor(fEd.valor.value);
    if (!valor) { aviso("Valor inválido", true); return; }
    try {
      checar(await sb.from("lancamentos").update({
        tipo: fEd.tipo.value, descricao: fEd.descricao.value.trim(), valor, data: fEd.data.value,
      }).eq("id", editando.id), "salvar");
      dlg.close(); aviso("Salvo ✓");
      await carregarMes(); telaMes();
    } catch (e) { /* aviso já mostrado */ }
  };
  document.getElementById("btnExcluirLanc").onclick = async () => {
    if (!confirm(`Excluir "${editando.descricao}" (${brl(editando.valor)})?`)) return;
    try {
      checar(await sb.from("lancamentos").delete().eq("id", editando.id), "excluir");
      dlg.close(); aviso("Excluído");
      await carregarMes(); telaMes();
    } catch (e) { /* aviso já mostrado */ }
  };

  // ---------------- Tela do ano ----------------
  async function telaAno() {
    $app.innerHTML = `<p class="carregando">Carregando ${st.ano}…</p>`;
    const lancs = await buscarTudo("data, tipo, valor, fixa_id, descricao", inicioMes(st.ano, 1), inicioMes(st.ano + 1, 1));
    const meses = Array.from({ length: 12 }, (_, i) => totaisDe(lancs.filter((l) => Number(l.data.slice(5, 7)) === i + 1)));
    const ano = totaisDe(lancs);
    const comDados = meses.filter((m) => m.receita || m.gastos || m.guardado).length;
    const maxBarra = Math.max(1, ...meses.map((m) => m.gastos + m.guardado));

    // Total por despesa fixa no ano
    const porFixa = {};
    for (const l of lancs.filter((x) => x.tipo === "fixa")) {
      const f = st.fixas.find((x) => x.id === l.fixa_id);
      const nome = f ? f.nome : l.descricao;
      porFixa[nome] = (porFixa[nome] || 0) + Number(l.valor);
    }
    const fixasOrd = Object.entries(porFixa).sort((a, b) => b[1] - a[1]);

    $app.innerHTML = `
      <section class="cartao sobra">
        <div class="rotulo">Guardado em ${st.ano}</div>
        <div class="valor">${brl(ano.guardado)}</div>
        <div class="dica">${comDados ? `Gastos: ${brl(ano.gastos)} · média ${brl(ano.gastos / comDados)} por mês` : "Sem lançamentos neste ano"}</div>
      </section>

      <section class="cartao">
        <h2>Mês a mês</h2>
        <div class="barras">${meses.map((m) => `
          <div class="col" title="${brl(m.gastos)} gastos, ${brl(m.guardado)} guardado">
            <div class="guard" style="height:${(m.guardado / maxBarra) * 100}%"></div>
            <div class="gasto" style="height:${(m.gastos / maxBarra) * 100}%"></div>
          </div>`).join("")}</div>
        <div class="eixo">${ABREV_MES.map((m) => `<span>${m}</span>`).join("")}</div>
        <div class="legenda"><span><i style="background:#d98b6d"></i>Gastos</span><span><i style="background:#6fb293"></i>Guardado</span></div>
      </section>

      <section class="cartao" style="overflow-x:auto">
        <table class="tabela">
          <thead><tr><th>R$</th><th>Entradas</th><th>Gastos</th><th>Guardado</th><th>Sobra</th></tr></thead>
          <tbody>
            ${meses.map((m, i) => `<tr class="clicavel" data-mes="${i + 1}">
              <td>${ABREV_MES[i]}</td><td>${curto(m.receita)}</td><td>${curto(m.gastos)}</td>
              <td>${curto(m.guardado)}</td><td class="${m.sobra < 0 ? "neg" : ""}">${curto(m.sobra)}</td></tr>`).join("")}
            <tr class="total"><td>Total</td><td>${curto(ano.receita)}</td><td>${curto(ano.gastos)}</td>
              <td>${curto(ano.guardado)}</td><td class="${ano.sobra < 0 ? "neg" : ""}">${curto(ano.sobra)}</td></tr>
          </tbody>
        </table>
        <p class="nota">Valores em reais, sem centavos. Toque num mês para abrir.</p>
      </section>

      <section class="cartao">
        <h2>Despesas fixas no ano <small>${brl(ano.fixa)}</small></h2>
        ${fixasOrd.length ? `<ul class="lista">${fixasOrd.map(([n, v]) =>
          `<li><span class="desc">${esc(n)}</span><span class="val">${brl(v)}</span></li>`).join("")}</ul>`
          : `<p class="vazio">Nenhuma.</p>`}
        <p class="nota">Gastos variáveis no ano: ${brl(ano.variavel)}</p>
      </section>`;

    document.querySelectorAll("tr[data-mes]").forEach((tr) => (tr.onclick = () => { st.mes = Number(tr.dataset.mes); abrir("mes"); }));
  }

  // ---------------- Ajustes ----------------
  function telaAjustes() {
    const ativas = st.fixas.filter((f) => f.ativo).sort((a, b) => a.ordem - b.ordem);
    const arquivadas = st.fixas.filter((f) => !f.ativo);
    $app.innerHTML = `
      <section class="cartao">
        <h2>Despesas fixas</h2>
        <div id="cfgFixas">
          ${ativas.map((f, i) => `
            <div class="cfg-fixa" data-id="${f.id}">
              <input class="cfg-nome" value="${esc(f.nome)}" maxlength="40" aria-label="Nome">
              <input class="cfg-padrao" value="${num2(f.valor_padrao)}" inputmode="decimal" placeholder="Padrão" aria-label="Valor padrão">
              <div class="acoes">
                <button class="cima" title="Subir" ${i === 0 ? "disabled" : ""}>↑</button>
                <button class="baixo" title="Descer" ${i === ativas.length - 1 ? "disabled" : ""}>↓</button>
                <button class="x" title="Excluir">✕</button>
              </div>
            </div>`).join("")}
        </div>
        <form class="nova-fixa" id="formNovaFixa">
          <input name="nome" placeholder="Nova despesa fixa" required maxlength="40">
          <input name="padrao" placeholder="Padrão" inputmode="decimal">
          <button class="primario" type="submit">+</button>
        </form>
        <p class="nota">“Padrão” é opcional: é o valor usado no botão “Preencher” do mês. Ao excluir, os meses antigos continuam com o valor que já tinham.</p>
        ${arquivadas.length ? `<p class="nota">Excluídas: ${arquivadas.map((f) => `<button class="link" data-reativar="${f.id}">${esc(f.nome)} (restaurar)</button>`).join(" · ")}</p>` : ""}
      </section>

      <section class="cartao">
        <h2>Importar a planilha antiga</h2>
        <p class="nota" style="margin-top:0">Escolha o arquivo <b>Despesas_Anuais.xlsx</b>. Os meses que já têm lançamentos no app são pulados, então pode importar sem medo de duplicar.</p>
        <input type="file" id="arqPlanilha" accept=".xlsx,.xls" style="margin-top:8px">
        <div id="resImport" class="importar-res"></div>
      </section>

      <section class="cartao">
        <h2>Backup</h2>
        <p class="nota" style="margin-top:0">O plano gratuito do Supabase não faz backup automático. Baixe uma cópia de vez em quando.</p>
        <button class="secundario" id="btnExportar" style="margin-top:8px">Baixar tudo em Excel</button>
      </section>

      <section class="cartao">
        <h2>Conta</h2>
        <p class="nota" style="margin-top:0">Conectado como ${esc(st.user.email)}</p>
        <button class="perigo" id="btnSair" style="margin-top:8px">Sair</button>
      </section>`;

    // Editar nome / padrão
    document.querySelectorAll(".cfg-fixa").forEach((linha) => {
      const id = linha.dataset.id;
      const f = st.fixas.find((x) => x.id === id);
      linha.querySelector(".cfg-nome").onchange = async (e) => {
        const nome = e.target.value.trim();
        if (!nome) { e.target.value = f.nome; return; }
        await atualizarFixa(id, { nome }, "Nome salvo ✓");
      };
      linha.querySelector(".cfg-padrao").onchange = async (e) => {
        const v = lerValor(e.target.value);
        if (Number.isNaN(v)) { aviso("Valor inválido", true); e.target.value = num2(f.valor_padrao); return; }
        await atualizarFixa(id, { valor_padrao: v }, "Padrão salvo ✓");
      };
      linha.querySelector(".cima").onclick = () => moverFixa(id, -1);
      linha.querySelector(".baixo").onclick = () => moverFixa(id, 1);
      linha.querySelector(".x").onclick = async () => {
        if (!confirm(`Excluir "${f.nome}" das despesas fixas?\nOs meses antigos continuam com os valores já lançados.`)) return;
        await atualizarFixa(id, { ativo: false }, "Excluída");
      };
    });
    document.querySelectorAll("[data-reativar]").forEach((b) => (b.onclick = () =>
      atualizarFixa(b.dataset.reativar, { ativo: true, ordem: ativas.length }, "Restaurada ✓")));

    document.getElementById("formNovaFixa").onsubmit = async (ev) => {
      ev.preventDefault();
      const f = ev.target;
      const padrao = lerValor(f.padrao.value);
      if (Number.isNaN(padrao)) { aviso("Valor padrão inválido", true); return; }
      try {
        checar(await sb.from("despesas_fixas").insert({ nome: f.nome.value.trim(), valor_padrao: padrao, ordem: ativas.length }), "criar");
        aviso("Despesa fixa criada ✓");
        await carregarFixas(); telaAjustes();
      } catch (e) { /* aviso já mostrado */ }
    };

    document.getElementById("arqPlanilha").onchange = (e) => e.target.files[0] && prepararImportacao(e.target.files[0]);
    document.getElementById("btnExportar").onclick = exportar;
    document.getElementById("btnSair").onclick = () => sb.auth.signOut();
  }

  async function atualizarFixa(id, campos, msg) {
    try {
      checar(await sb.from("despesas_fixas").update(campos).eq("id", id), "salvar");
      if ("nome" in campos) // mantém a descrição dos lançamentos igual ao novo nome
        checar(await sb.from("lancamentos").update({ descricao: campos.nome }).eq("fixa_id", id), "renomear lançamentos");
      aviso(msg);
      await carregarFixas(); telaAjustes();
    } catch (e) { /* aviso já mostrado */ }
  }

  async function moverFixa(id, dir) {
    const ativas = st.fixas.filter((f) => f.ativo).sort((a, b) => a.ordem - b.ordem);
    const i = ativas.findIndex((f) => f.id === id), j = i + dir;
    if (j < 0 || j >= ativas.length) return;
    [ativas[i], ativas[j]] = [ativas[j], ativas[i]];
    try {
      await Promise.all(ativas.map((f, k) => sb.from("despesas_fixas").update({ ordem: k }).eq("id", f.id).then((r) => checar(r, "ordenar"))));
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

    res.innerHTML = `
      <p><b>${novos.length}</b> lançamentos em <b>${mesesNovos.size}</b> meses prontos para importar.</p>
      ${mesesPulados.size ? `<p class="nota">${mesesPulados.size} mês(es) já existem no app e serão pulados.</p>` : ""}
      ${lido.avisos.length ? `<ul class="nota">${lido.avisos.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>` : ""}
      ${extras.length ? `<label class="check"><input type="checkbox" id="chkExtras">
        Importar também esses ganhos extras (o “sobra” desses meses vai ficar diferente da planilha)</label>` : ""}
      <button class="primario" id="btnConfirmaImport" ${novos.length ? "" : "disabled"}>Importar</button>`;

    document.getElementById("btnConfirmaImport").onclick = async (ev) => {
      ev.target.disabled = true;
      const lista = novos.concat(document.getElementById("chkExtras")?.checked ? extras : []);
      try {
        await gravarImportacao(lista, (msg) => (res.querySelector("p").textContent = msg));
        res.innerHTML = `<p>✓ Importação concluída: ${lista.length} lançamentos.</p>`;
        aviso("Planilha importada ✓");
        await carregarFixas();
      } catch (e) { res.insertAdjacentHTML("beforeend", `<p class="erro">Parou no meio: ${esc(e.message)}. Rode de novo que ele continua dos meses que faltaram.</p>`); }
    };
  }

  async function gravarImportacao(lista, progresso) {
    // Garante uma despesa fixa para cada nome usado na planilha
    const chave = (s) => Importador.norm(s);
    const mapa = new Map(st.fixas.map((f) => [chave(f.nome), f.id]));
    const faltam = [...new Set(lista.filter((l) => l.fixaNome && !mapa.has(chave(l.fixaNome))).map((l) => l.fixaNome))];
    if (faltam.length) {
      const r = await sb.from("despesas_fixas").insert(faltam.map((nome, i) => ({ nome, ordem: st.fixas.length + i }))).select();
      checar(r, "criar despesas fixas");
      r.data.forEach((f) => mapa.set(chave(f.nome), f.id));
    }
    // Grava mês a mês (se cair a internet, um mês nunca fica pela metade... quase: cada lote é 1 mês)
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
    if (!st.user || st.user.id !== user.id) setTimeout(() => entrar(user), 0); // fora do callback do supabase
  });

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
