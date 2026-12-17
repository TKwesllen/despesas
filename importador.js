// Lê a planilha Despesas_Anuais.xlsx (uma aba por ano, um bloco "Despesas <Mês>" por mês)
// e devolve uma lista de lançamentos prontos para gravar.
// Roda no navegador (SheetJS) - a planilha nunca sai do seu aparelho a não ser para o seu Supabase.
(function (global) {
  const MESES = ["janeiro","fevereiro","marco","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];

  const norm = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const num = (v) => (typeof v === "number" && isFinite(v) ? Math.round(v * 100) / 100 : 0);

  // Rótulo da planilha -> nome da despesa fixa do app (null = vira gasto variável)
  function nomeFixa(rotulo) {
    const n = norm(rotulo);
    if (n.startsWith("dizimo")) return "Dízimo";
    if (n.startsWith("cartao")) return "Cartão de crédito";
    if (n.startsWith("academia")) return "Academia";
    if (n.startsWith("moto")) return "Moto";
    if (n.startsWith("gasolina")) return "Gasolina";
    if (n.startsWith("cabelo")) return "Cabelo";
    if (n === "cell" || n.startsWith("celular")) return "Celular";
    return null;
  }

  function lerBloco(get, getCel, r0, c, rFim, ano, mes, out, avisos) {
    const data = `${ano}-${String(mes).padStart(2, "0")}-01`;
    let modo = "fixas";
    let salario = 0, salarioTemFormula = false, ganhosTotal = 0, guardadoLinha = 0;
    let outrosLinha = 0, variaveisLista = 0, totalLinha = null, restanteLinha = null;
    const ganhos = [], guardados = [];

    for (let r = r0 + 1; r <= rFim; r++) {
      const rotulo = get(r, c);
      const valor = num(get(r, c + 1));
      const n = norm(rotulo);
      if (!n && !(valor > 0)) continue;
      const desc = n ? String(rotulo).trim() : "Sem descrição";

      // Cabeçalhos/viradas de seção valem em qualquer modo
      if (n === "total") { if (modo === "fixas") totalLinha = valor; modo = modo === "fixas" ? "resumo" : "nada"; continue; }
      if (n === "item") { modo = "variaveis"; continue; }
      if (n.startsWith("ganhos")) { modo = "nada"; continue; }
      if (n === "servico") { modo = "ganhos"; continue; }
      if (n.startsWith("guardado ")) { modo = "guardados"; continue; }

      if (modo === "fixas") {
        if (n === "outros") { outrosLinha = valor; continue; } // soma da lista de baixo
        if (valor <= 0) continue;
        const fixa = nomeFixa(rotulo);
        if (fixa) out.push({ data, tipo: "fixa", descricao: fixa, valor, fixaNome: fixa });
        else out.push({ data, tipo: "variavel", descricao: desc, valor });
      } else if (modo === "resumo") {
        if (n === "salario") { salario = valor; const cel = getCel(r, c + 1); salarioTemFormula = !!(cel && cel.f); }
        else if (n === "guardado") guardadoLinha = valor;
        else if (n === "restante") restanteLinha = num(get(r, c + 1));
      } else if (modo === "variaveis") {
        if (valor > 0) { out.push({ data, tipo: "variavel", descricao: desc, valor }); variaveisLista += valor; }
      } else if (modo === "ganhos") {
        if (valor > 0) { ganhos.push({ descricao: desc, valor }); ganhosTotal += valor; }
      } else if (modo === "guardados") {
        if (valor > 0) guardados.push({ descricao: desc, valor });
      }
    }

    // "outros" digitado direto, sem a lista de itens embaixo
    const semDetalhe = Math.round((outrosLinha - variaveisLista) * 100) / 100;
    if (semDetalhe > 0.004) out.push({ data, tipo: "variavel", descricao: "Outros (sem detalhe)", valor: semDetalhe });

    const rotuloMes = `${String(mes).padStart(2, "0")}/${ano}`;
    if (salarioTemFormula) {
      // Salário = base + soma dos "Ganhos TI": separa os dois
      const base = Math.round((salario - ganhosTotal) * 100) / 100;
      if (base > 0.004) out.push({ data, tipo: "receita", descricao: "Salário", valor: base });
      for (const g of ganhos) out.push({ data, tipo: "receita", descricao: g.descricao, valor: g.valor });
    } else {
      // Salário digitado à mão. Os "Ganhos TI" entravam na conta? Confere pelo "Restante" da própria planilha.
      if (salario > 0) out.push({ data, tipo: "receita", descricao: "Salário", valor: salario });
      const entradaUsada = restanteLinha !== null && totalLinha !== null ? restanteLinha + totalLinha + guardadoLinha : null;
      const ganhosContavam = entradaUsada !== null && Math.abs(entradaUsada - (salario + ganhosTotal)) < 0.02;
      if (ganhosTotal > 0 && ganhosContavam)
        for (const g of ganhos) out.push({ data, tipo: "receita", descricao: g.descricao, valor: g.valor });
      else if (ganhosTotal > 0)
        avisos.push({ tipo: "ganhosFora", mes: rotuloMes, valor: ganhosTotal,
          itens: ganhos.map((g) => ({ data, tipo: "receita", descricao: g.descricao, valor: g.valor })) });
    }

    if (guardados.length) for (const g of guardados) out.push({ data, tipo: "guardado", descricao: g.descricao, valor: g.valor });
    else if (guardadoLinha > 0) out.push({ data, tipo: "guardado", descricao: "Guardado", valor: guardadoLinha });
  }

  function lerPlanilha(wb, XLSX) {
    const lancamentos = [];
    const avisos = [];
    for (const aba of wb.SheetNames) {
      const ano = parseInt(aba, 10);
      if (!(ano >= 2000 && ano <= 2100)) { avisos.push(`Aba "${aba}" ignorada (o nome não é um ano).`); continue; }
      const ws = wb.Sheets[aba];
      if (!ws || !ws["!ref"]) continue;
      const rg = XLSX.utils.decode_range(ws["!ref"]);
      const getCel = (r, c) => ws[XLSX.utils.encode_cell({ r, c })];
      const get = (r, c) => { const cel = getCel(r, c); return cel ? cel.v : undefined; };

      const blocos = [];
      for (let r = rg.s.r; r <= rg.e.r; r++)
        for (let c = rg.s.c; c <= rg.e.c; c++) {
          const v = get(r, c);
          if (typeof v !== "string") continue;
          const m = norm(v).match(/^despesas\s+([a-z]+)/);
          if (!m) continue;
          const mes = MESES.indexOf(m[1]) + 1;
          if (mes > 0) blocos.push({ r, c, mes });
        }

      for (const b of blocos) {
        const abaixo = blocos.filter((x) => x.c === b.c && x.r > b.r).map((x) => x.r);
        const rFim = abaixo.length ? Math.min(...abaixo) - 1 : rg.e.r;
        lerBloco(get, getCel, b.r, b.c, rFim, ano, b.mes, lancamentos, avisos);
      }
    }
    // Junta os avisos de "Ganhos TI fora da conta" numa frase só
    const fora = avisos.filter((a) => typeof a === "object");
    const textos = avisos.filter((a) => typeof a === "string");
    if (fora.length) {
      const soma = fora.reduce((s, a) => s + a.valor, 0);
      textos.push(`Em ${fora.length} mês(es) (${fora.map((a) => a.mes).join(", ")}) a planilha não somava os "Ganhos TI" no salário. ` +
        `Para o restante bater com a planilha, esses ganhos (R$ ${soma.toFixed(2).replace(".", ",")} no total) não foram importados.`);
    }
    const ganhosFora = fora.flatMap((a) => a.itens);
    return { lancamentos, avisos: textos, ganhosFora };
  }

  const api = { lerPlanilha, nomeFixa, norm };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.Importador = api;
})(typeof window !== "undefined" ? window : globalThis);
