/* HealthMeta — interface, rotas, IMC, montador e conta local.
   Os dados vêm de js/data.js. Nada é enviado para servidor. */
(function () {
  "use strict";

  /* ---------- utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const KEYS = {
    session: "healthmeta_session",
    users: "healthmeta_users",
    imc: "healthmeta_ultimo_imc",
    favFrutas: "healthmeta_fav_frutas",
    favPratos: "healthmeta_fav_pratos",
    meusPratos: "healthmeta_meus_pratos",
    hist: "healthmeta_hist_"
  };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* armazenamento indisponível */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignora */ } }
  };
  const norm = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const fmt = (n, d = 0) => Number(n).toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const hoje = () => new Date().toLocaleDateString("pt-BR");

  /* cria elementos com segurança (texto sempre via textContent) */
  function h(tag, props, ...kids) {
    const node = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? "" : String(v));
      }
    }
    kids.flat().forEach((c) => {
      if (c == null || c === false) return;
      node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    });
    return node;
  }
  const fadeIn = (e) => e.target.classList.add("loaded");
  const hideImg = (e) => { e.target.style.visibility = "hidden"; };

  /* ---------- IMC e faixas ---------- */
  function classificar(imc) {
    if (imc < 18.5) return "abaixo";
    if (imc < 25) return "normal";
    if (imc < 30) return "sobrepeso";
    return "obesidade";
  }
  const GUIA_FAIXA = {
    abaixo: "Prioridade para pratos energéticos e proteicos, para ganhar peso com segurança, e bebidas com calorias úteis, como smoothie de banana e água de coco.",
    normal: "Pratos equilibrados e bebidas do dia a dia em destaque. O objetivo é manter o que já funciona.",
    sobrepeso: "Pratos mais leves e proteicos sobem no topo, assim como bebidas de poucas calorias, como água aromatizada, hibisco, chás e café sem açúcar.",
    obesidade: "Versões mais leves e proteicas sobem no topo, com bebidas de poucas calorias. É uma orientação geral: procure médico e nutricionista para um plano individual."
  };
  const BEBIDAS_LEVES = ["agua-aromatizada", "cha-hibisco", "cha-verde", "cafe", "suco-verde"];
  const BEBIDAS_CALORICAS = ["smoothie-banana", "agua-coco", "suco-laranja"];

  function scorePrato(p, chave) {
    if (!chave) return 0;
    if (chave === "abaixo") return (p.kcal >= 580 ? 2 : 0) + (p.proteina >= 35 ? 1 : 0) - (p.kcal < 450 ? 1 : 0);
    if (chave === "normal") return ((p.kcal >= 450 && p.kcal <= 650) ? 1 : 0) + (p.proteina >= 25 ? 1 : 0);
    if (chave === "sobrepeso") return (p.kcal <= 560 ? 2 : 0) + (p.proteina >= 30 ? 1 : 0) + (p.gordura <= 20 ? 1 : 0) - (p.kcal > 620 ? 2 : 0);
    return (p.kcal <= 530 ? 2 : 0) + (p.proteina >= 30 ? 1 : 0) + (p.gordura <= 18 ? 1 : 0) - (p.kcal > 600 ? 2 : 0);
  }
  function recomendadoPrato(p, chave) {
    if (!chave) return false;
    const limiar = chave === "normal" ? 2 : 3;
    return scorePrato(p, chave) >= limiar;
  }
  function scoreBebida(b, chave) {
    if (!chave || b.id === "refrigerante") return chave ? -3 : 0;
    const leve = BEBIDAS_LEVES.includes(b.id);
    const calorica = BEBIDAS_CALORICAS.includes(b.id);
    if (chave === "abaixo") return calorica ? 2 : 1;
    if (chave === "normal") return leve ? 2 : 1;
    if (chave === "sobrepeso") return leve ? 3 : -1;
    return leve ? 3 : -2;
  }
  function recomendadoBebida(b, chave) { return !!chave && b.id !== "refrigerante" && scoreBebida(b, chave) >= 2; }

  /* ---------- conta local ---------- */
  function usuarioAtual() {
    const email = store.get(KEYS.session, null);
    const users = store.get(KEYS.users, {});
    return email && users[email] ? { email, nome: users[email].nome } : null;
  }
  async function hashSenha(email, senha) {
    const bytes = new TextEncoder().encode(email + "|" + senha);
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", bytes);
      return "sha256:" + Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    /* fallback sem contexto seguro: só para uso local, não criptográfico */
    let x = 0x811c9dc5;
    for (const b of bytes) { x ^= b; x = Math.imul(x, 0x01000193) >>> 0; }
    return "fnv:" + x.toString(16);
  }
  const historicoDe = (email) => store.get(KEYS.hist + email, []);
  const imcSalvo = () => store.get(KEYS.imc, null);

  function atualizarCabecalho() {
    const u = usuarioAtual();
    $("#entrarLink").hidden = !!u;
    $("#accountUser").hidden = !u;
    $("#themeToggleHeader").hidden = !!u;
    $$("[data-auth]").forEach((a) => { a.hidden = !u; });
    if (u) {
      $("#accountName").textContent = u.nome.split(" ")[0];
      $("#avatar").textContent = u.nome.trim().charAt(0).toUpperCase();
    }
  }

  /* ---------- aviso e roteamento ---------- */
  let redirecionando = false;
  function mostrarAviso(msg) {
    const box = $("#notice");
    box.textContent = msg || "";
    box.hidden = !msg;
  }
  function redirect(hash, msg) {
    redirecionando = true;
    if (msg) mostrarAviso(msg);
    location.replace(hash);
  }

  const TITULOS = {
    inicio: "HealthMeta: educação alimentar gratuita e prática",
    aprender: "Aprender: o que cada nutriente faz",
    frutas: "Frutas: calorias e nutrientes por porção",
    pratos: "Meu prato: receitas e montagem",
    bebidas: "Bebidas: açúcar e cafeína comparados",
    calculadora: "Calculadora de IMC",
    treinos: "Treinos em casa e na academia",
    "boas-praticas": "Boas práticas de saúde",
    entrar: "Entrar ou criar conta",
    historico: "Seu histórico de IMC"
  };
  let ultimaRota = null;

  function rotear() {
    const partes = (location.hash || "#inicio").slice(1).split("/");
    let rota = decodeURIComponent(partes[0] || "inicio");
    const sub = partes[1] ? decodeURIComponent(partes[1]) : null;
    if (rota === "tema") rota = "boas-praticas";
    if (!Object.prototype.hasOwnProperty.call(TITULOS, rota)) rota = "inicio";
    const logado = !!usuarioAtual();
    if (rota === "historico" && !logado) return redirect("#entrar", "Entre na sua conta para ver o histórico.");
    if (rota === "entrar" && logado) return redirect("#historico");
    if (!redirecionando) mostrarAviso("");
    redirecionando = false;
    mostrarView(rota, sub);
  }

  function mostrarView(rota, sub) {
    const trocou = rota !== ultimaRota;
    ultimaRota = rota;
    $$(".view").forEach((v) => v.classList.toggle("is-active", v.dataset.view === rota));
    $$("[data-link]").forEach((a) => {
      if (a.dataset.link === rota) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    const entrarLink = $("#entrarLink");
    if (entrarLink) {
      if (rota === "entrar") entrarLink.setAttribute("aria-current", "page");
      else entrarLink.removeAttribute("aria-current");
    }
    document.title = TITULOS[rota];
    fecharMenu();
    RENDER[rota](sub);
    if (trocou) {
      window.scrollTo(0, 0);
      $("#conteudo").focus({ preventScroll: true });
    }
  }

  function fecharMenu() {
    const nav = $("#siteNav");
    const nt = $("#nav-toggle");
    if (nav) nav.classList.remove("is-open");
    if (nt) nt.setAttribute("aria-expanded", "false");
    if (typeof window.closeSidebar === "function") window.closeSidebar();
  }

  /* ---------- imagens e cartões de prato ---------- */
  function macro(label, val) {
    return h("div", null, h("dt", null, label), h("dd", null, val));
  }

  function dishRow(p, opts = {}) {
    const favs = store.get(KEYS.favPratos, []);
    const isFav = favs.includes(p.id);
    const tags = p.tags && p.tags.length ? p.tags.join(" · ") : null;
    return h("article", { class: "dish" },
      h("div", { class: "media" },
        h("img", { src: p.foto, alt: p.nome, width: 800, height: 600, loading: "lazy", onload: fadeIn, onerror: hideImg })),
      h("div", null,
        h("h3", null, p.nome),
        h("p", { class: "dish-meta" }, [p.cozinha, p.sabor, p.tempo + " min", p.dificuldade, opts.destaque ? "Indicado pela sua faixa" : null].filter(Boolean).join(" · ")),
        h("dl", { class: "dish-macros" },
          macro("Calorias", p.kcal + " kcal"),
          macro("Proteína", p.proteina + " g"),
          macro("Carboidrato", p.carboidrato + " g"),
          macro("Gordura", p.gordura + " g")),
        tags ? h("p", { class: "dish-tags" }, tags) : null,
        opts.completo ? h("div", { class: "dish-actions" },
          h("button", { type: "button", class: "fav-btn", "aria-pressed": isFav ? "true" : "false", onclick: () => alternarFavPrato(p.id) },
            isFav ? "Nos favoritos" : "Favoritar")) : null,
        opts.completo ? h("details", { class: "recipe" },
          h("summary", null, "Ver receita"),
          h("h4", null, "Ingredientes"),
          h("ul", null, p.ingredientes.map((i) => h("li", null, i))),
          h("h4", null, "Preparo"),
          h("ol", null, p.preparo.map((i) => h("li", null, i))),
          p.ref ? h("p", { class: "small muted" }, "Inspiração: " + p.ref + ". Versão caseira, não endosso da fonte.") : null) : null));
  }

  /* ---------- INÍCIO ---------- */
  function renderInicio() {
    $("#homePratos").replaceChildren(...PRATOS.slice(0, 3).map((p) => dishRow(p)));
    const bloco = $("#homeImc > div");
    bloco.querySelectorAll(".imc-last").forEach((n) => n.remove());
    const s = imcSalvo();
    if (s) bloco.append(h("p", { class: "imc-last" }, "Seu último IMC: " + fmt(s.imc, 1) + " (" + FAIXAS[s.chave].nome.toLowerCase() + ")."));
  }

  /* ---------- APRENDER ---------- */
  let conceitoIdx = 0;
  function renderAprender() {
    const nav = $("#conceitosNav");
    if (!nav.children.length) {
      CONCEITOS.forEach((c, i) => {
        nav.append(h("button", {
          type: "button", role: "tab", id: "tab-" + c.id, "aria-controls": "conceitoPainel",
          "aria-selected": "false", onclick: () => mostrarConceito(i)
        }, c.nome));
      });
      $("#refLista").replaceChildren(...REFERENCIAS.map((r) => h("li", null,
        h("strong", null, r.nome),
        h("span", { class: "org" }, r.org),
        h("p", null, r.texto),
        h("a", { href: r.link, target: "_blank", rel: "noopener noreferrer" }, "Abrir a fonte"))));
    }
    mostrarConceito(conceitoIdx);
  }
  function mostrarConceito(i) {
    conceitoIdx = i;
    const c = CONCEITOS[i];
    $$("#conceitosNav button").forEach((b, j) => b.setAttribute("aria-selected", j === i ? "true" : "false"));
    $("#conceitoPainel").replaceChildren(
      h("h2", null, c.nome),
      h("p", { class: "resumo" }, c.resumo),
      h("p", { class: "muted" }, c.oQueE),
      h("div", { class: "learn-cols" },
        h("div", null, h("h3", null, "Para que serve"), h("ul", null, c.servePara.map((x) => h("li", null, x)))),
        h("div", null, h("h3", null, "Onde encontrar"), h("ul", null, c.ondeEncontrar.map((x) => h("li", null, x))))),
      h("div", { class: "learn-tip" },
        h("h3", null, "Dica prática"),
        h("p", null, c.dica),
        h("p", { class: "small" }, "Exemplo: " + c.exemplo),
        h("span", { class: "learn-meta" }, c.macro)));
  }

  /* ---------- FRUTAS ---------- */
  const frutaEst = { cat: "", busca: "", ordem: "nome", id: "banana", grams: null };
  function initFrutas() {
    const cats = $("#frutaCats");
    const todas = [{ id: "", nome: "Todas" }].concat(FRUTA_CATEGORIAS);
    cats.replaceChildren(...todas.map((c) => h("button", {
      type: "button", class: "seg-btn" + (c.id === frutaEst.cat ? " is-on" : ""),
      "aria-pressed": c.id === frutaEst.cat ? "true" : "false",
      onclick: () => { frutaEst.cat = c.id; $$("#frutaCats button").forEach((b, j) => { const on = todas[j].id === c.id; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }); renderFrutaLista(); }
    }, c.nome)));
    $("#frutaBusca").addEventListener("input", (e) => { frutaEst.busca = e.target.value; renderFrutaLista(); });
    $("#frutaOrdem").addEventListener("change", (e) => { frutaEst.ordem = e.target.value; renderFrutaLista(); });
  }
  function renderFrutas(sub) {
    if (sub && FRUTAS.some((f) => f.id === sub)) { frutaEst.id = sub; frutaEst.grams = null; }
    renderFrutaLista();
    renderFrutaDetalhe();
  }
  function renderFrutaLista() {
    const q = norm(frutaEst.busca.trim());
    let lista = FRUTAS.filter((f) => (!frutaEst.cat || f.categorias.includes(frutaEst.cat)) && (!q || norm(f.nome).includes(q)));
    const ord = {
      nome: (a, b) => a.nome.localeCompare(b.nome, "pt-BR"),
      kcal: (a, b) => a.kcal - b.kcal,
      fibra: (a, b) => b.fibra - a.fibra,
      ig: (a, b) => a.ig - b.ig
    }[frutaEst.ordem];
    lista = lista.slice().sort(ord);
    const ul = $("#frutaLista");
    if (!lista.length) { ul.replaceChildren(h("li", { class: "muted", style: "padding:16px 0" }, "Nenhuma fruta encontrada.")); return; }
    ul.replaceChildren(...lista.map((f) => h("li", null,
      h("button", { type: "button", "aria-current": f.id === frutaEst.id ? "true" : null, onclick: () => selecionarFruta(f.id) },
        h("img", { class: "fl-thumb", src: f.foto, alt: "", width: 44, height: 44, loading: "lazy", onload: fadeIn, onerror: hideImg }),
        h("span", { class: "fl-name" }, f.nome),
        h("span", { class: "fl-kcal" }, f.kcal + " kcal/100 g")))));
  }
  function selecionarFruta(id) {
    frutaEst.id = id;
    frutaEst.grams = null;
    history.replaceState(null, "", "#frutas/" + id);
    renderFrutaLista();
    renderFrutaDetalhe();
  }
  function renderFrutaDetalhe() {
    const f = FRUTAS.find((x) => x.id === frutaEst.id) || FRUTAS[0];
    frutaEst.id = f.id;
    if (frutaEst.grams == null) frutaEst.grams = f.porcaoG;
    const favs = store.get(KEYS.favFrutas, []);
    const isFav = favs.includes(f.id);
    const g = frutaEst.grams;
    $("#frutaDetalhe").replaceChildren(
      h("div", { class: "fd-head" },
        h("div", null, h("h2", null, f.nome)),
        h("button", { type: "button", class: "fav-btn", "aria-pressed": isFav ? "true" : "false", onclick: () => alternarFavFruta(f.id) }, isFav ? "Nos favoritos" : "Favoritar")),
      h("p", { class: "fd-frase" }, f.frase),
      h("div", { class: "media fd-photo" }, h("img", { src: f.foto, alt: f.nome, width: 800, height: 450, onload: fadeIn, onerror: hideImg })),
      h("div", { class: "porcao" },
        h("div", { class: "porcao-row" },
          h("label", { for: "gRange" }, "Quantidade"),
          h("input", { id: "gRange", type: "range", min: 10, max: 500, step: 5, value: g, "aria-describedby": "gHint" }),
          h("input", { id: "gNum", type: "number", min: 1, max: 1000, step: 1, value: g, "aria-label": "Gramas" }),
          h("span", null, "g")),
        h("div", { class: "porcao-row" },
          h("button", { type: "button", class: "btn btn-ghost btn-sm", id: "gRef" }, "Usar a porção de referência"),
          h("span", { class: "porcao-hint", id: "gHint" }, "Referência: " + f.porcaoRotulo + " (" + f.porcaoG + " g)."))),
      h("div", { id: "frutaValores" }),
      h("div", { class: "fd-cols" },
        h("div", null, h("h3", null, "Benefícios"), h("ul", null, f.beneficios.map((b) => h("li", null, b)))),
        h("div", null, h("h3", null, "Na escolha e no preparo"), h("p", null, f.dica))),
      h("p", { class: "fd-note alert" }, f.atencao),
      h("p", { class: "fd-note" }, "Safra: " + f.safra + ". Índice glicêmico " + f.ig + ", classificado como " + f.igRotulo.toLowerCase() + ".")
    );
    const range = $("#gRange"), num = $("#gNum");
    const setG = (v) => {
      const n = Math.min(1000, Math.max(1, Math.round(Number(v) || f.porcaoG)));
      frutaEst.grams = n;
      range.value = Math.min(500, n); num.value = n;
      renderValores(f, n);
    };
    range.addEventListener("input", (e) => setG(e.target.value));
    num.addEventListener("change", (e) => setG(e.target.value));
    $("#gRef").addEventListener("click", () => setG(f.porcaoG));
    renderValores(f, g);
  }
  function renderValores(f, g) {
    const k = g / 100;
    const v = (x) => x * k;
    $("#frutaValores").replaceChildren(
      h("dl", { class: "nutri-big" },
        h("div", null, h("dt", null, "Calorias"), h("dd", null, Math.round(f.kcal * k) + " kcal")),
        h("div", null, h("dt", null, "Carboidrato"), h("dd", null, fmt(v(f.c), 1) + " g")),
        h("div", null, h("dt", null, "Fibra"), h("dd", null, fmt(v(f.fibra), 1) + " g")),
        h("div", null, h("dt", null, "Açúcar"), h("dd", null, fmt(v(f.acucar), 1) + " g"))),
      h("dl", { class: "nutri" },
        [
          ["Proteína", v(f.p), "g"], ["Gordura", v(f.g), "g"], ["Água", v(f.agua), "g"],
          ["Vitamina C", v(f.vitC), "mg"], ["Potássio", v(f.potassio), "mg"], ["Folato", v(f.folato), "µg"],
          ["Cálcio", v(f.calcio), "mg"], ["Ferro", v(f.ferro), "mg"]
        ].map(([nome, val, un]) => h("div", null, h("dt", null, nome), h("dd", null, fmt(val, val < 10 ? 1 : 0) + " " + un)))));
  }
  function alternarFavFruta(id) {
    const favs = store.get(KEYS.favFrutas, []);
    const novo = favs.includes(id) ? favs.filter((x) => x !== id) : favs.concat(id);
    store.set(KEYS.favFrutas, novo);
    renderFrutaDetalhe();
  }

  /* ---------- PRATOS ---------- */
  const pratoEst = { busca: "", cozinha: "", tempo: 0, restr: new Set(), soFavs: false };
  const sel = {};
  let montagem = null;
  function initPratos() {
    const coz = $("#pratoCozinha");
    [...new Set(PRATOS.map((p) => p.cozinha))].sort().forEach((c) => coz.append(h("option", { value: c }, c)));
    $("#pratoBusca").addEventListener("input", (e) => { pratoEst.busca = e.target.value; renderPratosLista(); });
    coz.addEventListener("change", (e) => { pratoEst.cozinha = e.target.value; renderPratosLista(); });
    $("#pratoTempo").addEventListener("change", (e) => { pratoEst.tempo = Number(e.target.value); renderPratosLista(); });
    $$("#pratoChips .chip[data-r]").forEach((b) => b.addEventListener("click", () => {
      const r = b.dataset.r;
      const ativo = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", ativo ? "true" : "false");
      if (r === "favoritos") pratoEst.soFavs = ativo;
      else if (ativo) pratoEst.restr.add(r); else pratoEst.restr.delete(r);
      renderPratosLista();
    }));
    $("#pratoLimpar").addEventListener("click", () => {
      pratoEst.busca = ""; pratoEst.cozinha = ""; pratoEst.tempo = 0; pratoEst.restr.clear(); pratoEst.soFavs = false;
      $("#pratoBusca").value = ""; coz.value = ""; $("#pratoTempo").value = "0";
      $$("#pratoChips .chip[data-r]").forEach((b) => b.setAttribute("aria-pressed", "false"));
      renderPratosLista();
    });
    $("#salvarMeuPrato").addEventListener("click", salvarMeuPrato);
    $("#meusPratos").addEventListener("click", (e) => {
      const id = e.target.closest("[data-del]");
      if (!id) return;
      store.set(KEYS.meusPratos, store.get(KEYS.meusPratos, []).filter((x) => x.id !== id.dataset.del));
      renderMeusPratos();
    });
    /* montador */
    const form = $("#montadorForm");
    form.replaceChildren(...MONTE_GRUPOS.map((g) => {
      sel[g.id] = 0;
      return h("fieldset", { class: "bgroup" },
        h("legend", null, h("span", { class: "bg-titulo" }, g.titulo), h("span", { class: "bg-ajuda" }, g.ajuda)),
        g.opcoes.map((o, i) => h("label", { class: "bopt" },
          h("input", { type: "radio", name: g.id, value: i, checked: i === 0 ? true : null }),
          h("span", { class: "bopt-nome" }, o.nome),
          h("span", { class: "bopt-kcal" }, o.kcal + " kcal"))));
    }));
    form.addEventListener("change", (e) => {
      if (e.target.name in sel) { sel[e.target.name] = Number(e.target.value); recalcMontador(); }
    });
    recalcMontador();
  }
  function renderPratos() {
    renderPratosLista();
    renderMeusPratos();
    const s = imcSalvo();
    const aviso = $("#pratosImc");
    aviso.hidden = !s;
    if (s) aviso.textContent = "Sua faixa de IMC: " + FAIXAS[s.chave].nome + ". " + GUIA_FAIXA[s.chave];
  }
  function renderPratosLista() {
    const favs = store.get(KEYS.favPratos, []);
    const s = imcSalvo();
    const q = norm(pratoEst.busca.trim());
    let lista = PRATOS.filter((p) =>
      (!q || norm(p.nome + " " + p.cozinha + " " + p.sabor).includes(q)) &&
      (!pratoEst.cozinha || p.cozinha === pratoEst.cozinha) &&
      (!pratoEst.tempo || p.tempo <= pratoEst.tempo) &&
      [...pratoEst.restr].every((r) => p.restricoes.includes(r)) &&
      (!pratoEst.soFavs || favs.includes(p.id)));
    const chave = s ? s.chave : null;
    if (chave) lista = lista.map((p, i) => ({ p, i, sc: scorePrato(p, chave) }))
      .sort((a, b) => b.sc - a.sc || a.i - b.i).map((x) => x.p);
    $("#pratoContagem").textContent = "Mostrando " + lista.length + " de " + PRATOS.length + " pratos.";
    const box = $("#pratoLista");
    if (!lista.length) { box.replaceChildren(h("p", { class: "dish-empty" }, "Nenhum prato combina com esses filtros. Tente tirar algum deles.")); return; }
    box.replaceChildren(...lista.map((p) => dishRow(p, { completo: true, destaque: recomendadoPrato(p, chave) })));
  }
  function recalcMontador() {
    let kcal = 0, p = 0, c = 0, g = 0;
    const nomes = [];
    MONTE_GRUPOS.forEach((grupo) => {
      const o = grupo.opcoes[sel[grupo.id]];
      kcal += o.kcal; p += o.p; c += o.c; g += o.g;
      nomes.push(grupo.titulo + ": " + o.nome);
    });
    const energia = p * 4 + c * 4 + g * 9 || 1;
    $("#tKcal").textContent = Math.round(kcal);
    $("#tP").textContent = fmt(p, 0) + " g";
    $("#tC").textContent = fmt(c, 0) + " g";
    $("#tG").textContent = fmt(g, 0) + " g";
    const bar = $("#macroBar").children;
    bar[0].style.width = ((p * 4) / energia * 100) + "%";
    bar[1].style.width = ((c * 4) / energia * 100) + "%";
    bar[2].style.width = ((g * 9) / energia * 100) + "%";
    $("#resumoItens").replaceChildren(...nomes.map((t) => h("li", null, t)));
    montagem = { kcal: Math.round(kcal), p, c, g, nomes };
  }
  function salvarMeuPrato() {
    const m = montagem;
    const nome = ($("#nomeMeuPrato").value.trim() || "Meu prato").slice(0, 60);
    const lista = store.get(KEYS.meusPratos, []);
    lista.unshift({ id: Date.now().toString(36), nome, data: hoje(), kcal: m.kcal, p: m.p, c: m.c, g: m.g, itens: m.nomes });
    store.set(KEYS.meusPratos, lista.slice(0, 30));
    $("#nomeMeuPrato").value = "";
    $("#msgMeuPrato").textContent = "Prato salvo neste navegador.";
    renderMeusPratos();
  }
  function renderMeusPratos() {
    const lista = store.get(KEYS.meusPratos, []);
    const box = $("#meusPratos");
    if (!lista.length) { box.replaceChildren(); return; }
    box.replaceChildren(
      h("h2", null, "Meus pratos salvos"),
      h("ul", { class: "saved-list" }, lista.map((m) => h("li", null,
        h("div", null,
          h("h3", null, m.nome),
          h("p", { class: "small muted" }, m.data + " · " + m.kcal + " kcal aprox. · P " + fmt(m.p) + " g, C " + fmt(m.c) + " g, G " + fmt(m.g) + " g"),
          h("p", { class: "small" }, m.itens.map((t) => t.split(": ")[1]).join(", "))),
        h("button", { type: "button", class: "btn btn-ghost btn-sm", "data-del": m.id }, "Remover")))));
  }
  function alternarFavPrato(id) {
    const favs = store.get(KEYS.favPratos, []);
    store.set(KEYS.favPratos, favs.includes(id) ? favs.filter((x) => x !== id) : favs.concat(id));
    renderPratosLista();
  }

  /* ---------- BEBIDAS ---------- */
  function renderBebidas() {
    const s = imcSalvo();
    const chave = s ? s.chave : null;
    const aviso = $("#bebidasImc");
    aviso.hidden = !s;
    if (s) aviso.textContent = "Sua faixa de IMC: " + FAIXAS[s.chave].nome + ". " + GUIA_FAIXA[s.chave];
    let lista = BEBIDAS.map((b, i) => ({ b, i, sc: scoreBebida(b, chave) }));
    if (chave) lista.sort((a, b) => b.sc - a.sc || a.i - b.i);
    lista = lista.map((x) => x.b);
    $("#bebidasTabela").replaceChildren(...lista.map((b) => h("tr", { class: recomendadoBebida(b, chave) ? "destaque" : null },
      h("td", null, b.nome, recomendadoBebida(b, chave) ? h("span", { class: "tag-imc" }, "Indicada pela sua faixa") : null),
      h("td", { "data-label": "Porção" }, b.porcao),
      h("td", { "data-label": "Calorias" }, b.kcal),
      h("td", { "data-label": "Açúcar" }, b.acucar),
      h("td", { "data-label": "Cafeína" }, b.cafeina))));
    $("#bebidasLista").replaceChildren(...lista.map((b) => h("article", { class: "drink" },
      h("div", { class: "media" }, h("img", { src: b.foto, alt: b.nome, width: 800, height: 600, loading: "lazy", onload: fadeIn, onerror: hideImg })),
      h("div", null,
        h("h3", null, b.nome),
        h("p", { class: "tipo" }, b.tipo),
        h("p", { class: "resumo" }, b.resumo),
        h("dl", { class: "drink-facts" },
          macro("Porção", b.porcao), macro("Calorias", b.kcal), macro("Açúcar", b.acucar), macro("Cafeína", b.cafeina)),
        h("div", { class: "drink-cols" },
          h("div", null, h("h4", null, "Benefícios"), h("ul", null, b.beneficios.map((x) => h("li", null, x)))),
          h("div", null, h("h4", null, "Atenção"), h("p", null, b.atencao))),
        h("p", { class: "drink-dica" }, b.dica)))));
  }

  /* ---------- CALCULADORA ---------- */
  function initCalc() {
    $("#imcForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const peso = Number(String($("#imcPeso").value).replace(",", "."));
      const altura = Number($("#imcAltura").value);
      const erro = $("#imcErro");
      if (!(peso >= 20 && peso <= 300) || !(altura >= 100 && altura <= 250)) {
        erro.textContent = "Informe peso entre 20 e 300 kg e altura entre 100 e 250 cm.";
        erro.hidden = false;
        return;
      }
      erro.hidden = true;
      const alturaM = altura / 100;
      const imc = peso / (alturaM * alturaM);
      const chave = classificar(imc);
      const r = { peso, altura, imc, chave, ts: Date.now(), data: hoje() };
      store.set(KEYS.imc, { chave, imc: Number(imc.toFixed(1)), peso, altura, ts: r.ts });
      const u = usuarioAtual();
      if (u) {
        const lista = historicoDe(u.email);
        lista.push({ data: r.data, ts: r.ts, peso, altura, imc: Number(imc.toFixed(1)), chave });
        store.set(KEYS.hist + u.email, lista);
        $("#imcSalvoMsg").textContent = "Cálculo salvo no seu histórico.";
      } else {
        $("#imcSalvoMsg").textContent = "Este cálculo não foi salvo. Entre na sua conta para guardar o histórico.";
      }
      renderResultado(r);
    });
  }
  function renderCalc() {
    const s = imcSalvo();
    if (s && !$("#imcPeso").value) { $("#imcPeso").value = s.peso; $("#imcAltura").value = s.altura; }
    const u = usuarioAtual();
    if (!u) $("#imcSalvoMsg").textContent = "";
    if (s) renderResultado({ imc: s.imc, chave: s.chave, peso: s.peso, altura: s.altura });
  }
  function renderResultado(r) {
    const F = FAIXAS[r.chave];
    const pos = (Math.min(40, Math.max(15, r.imc)) - 15) / 25 * 100;
    $("#imcResultado").replaceChildren(
      h("p", { class: "muted small", style: "margin:0 0 6px" }, "Seu IMC"),
      h("p", { class: "imc-valor" }, fmt(r.imc, 1)),
      h("p", { class: "imc-faixa" }, F.nome),
      h("p", { class: "imc-sub" }, "Faixa de referência: " + F.faixa + ". Objetivo geral: " + F.objetivo.toLowerCase() + "."),
      h("div", { class: "escala", role: "img", "aria-label": "Escala do IMC, com a marcação em " + fmt(r.imc, 1) },
        h("div", { class: "escala-barra" }, h("span", { class: "z1" }), h("span", { class: "z2" }), h("span", { class: "z3" }), h("span", { class: "z4" })),
        h("span", { class: "escala-marca", style: "left:" + pos + "%" }),
        h("div", { class: "escala-legenda" },
          h("span", null, h("b", null, "Abaixo"), h("small", null, "< 18,5")),
          h("span", null, h("b", null, "Normal"), h("small", null, "18,5 a 24,9")),
          h("span", null, h("b", null, "Sobrepeso"), h("small", null, "25 a 29,9")),
          h("span", null, h("b", null, "Obesidade"), h("small", null, "30 ou mais")))),
    );
    const orient = $("#imcOrientacao");
    orient.hidden = false;
    orient.replaceChildren(h("div", { class: "calc-orient-card" },
      h("div", { class: "calc-cols" },
        h("div", null, h("h3", null, "O que fazer"), h("ul", null, F.acoes.map((a) => h("li", null, a)))),
        h("div", null, h("h3", null, "Alimentação"), h("ul", null, F.alimentacao.map((a) => h("li", null, a))))),
      h("p", { class: "calc-orient-ganhar" }, F.ganhar),
      h("p", { class: "aviso-imc" }, F.atencao + " O IMC não diferencia massa muscular de gordura e não substitui uma avaliação de saúde. Veja também a seção ", h("a", { href: "#treinos" }, "Treinos"), ".")));
  }

  /* ---------- TREINOS ---------- */
  let treinoAba = "casa";
  function initTreinos() {
    $$("#treinoAba button").forEach((b) => b.addEventListener("click", () => {
      treinoAba = b.dataset.aba;
      $$("#treinoAba button").forEach((x) => {
        const on = x === b;
        x.classList.toggle("is-on", on);
        x.setAttribute("aria-selected", on ? "true" : "false");
      });
      renderTreinos();
    }));
  }
  function renderTreinos() {
    const s = imcSalvo();
    const chave = s ? s.chave : "normal";
    const F = FAIXAS[chave];
    $("#treinosLede").textContent = s
      ? "Exercícios ajustados à faixa do seu último IMC (" + F.nome.toLowerCase() + "). Os treinos são sugestões gerais: confirme com um profissional."
      : "Sugestão geral para adultos. Calcule seu IMC para ajustar os exercícios à sua faixa.";
    $("#treinoConteudo").replaceChildren(
      h("div", { class: "train-grid" },
        h("ul", { class: "train-list", "aria-label": "Exercícios" }, F[treinoAba].map(([nome, desc]) => h("li", null, h("strong", null, nome), h("span", null, desc)))),
        h("div", { class: "train-side" },
          h("h2", null, "Como organizar a semana"),
          h("ul", null, F.treinos.map((t) => h("li", null, t))),
          h("p", { class: "alerta" }, F.atencao))));
  }

  /* ---------- BOAS PRÁTICAS ---------- */
  const SVG_TEMAS = ["alimentacao", "atividade", "treinos-casa", "academia", "hidratacao", "descanso"];
  function renderBoasPraticas(sub) {
    const box = $("#bpConteudo");
    const i = sub == null ? -1 : Number(sub);
    if (Number.isInteger(i) && i >= 0 && i < TOPICOS.length) {
      const [titulo, resumo, paragrafos] = TOPICOS[i];
      const ant = i > 0 ? TOPICOS[i - 1] : null;
      const prox = i < TOPICOS.length - 1 ? TOPICOS[i + 1] : null;
      document.title = titulo + " | HealthMeta";
      box.replaceChildren(
        h("article", { class: "bp-article" },
          h("a", { class: "bp-back", href: "#boas-praticas" }, "← Todos os temas"),
          h("h1", null, titulo),
          h("p", { class: "resumo" }, resumo),
          paragrafos.map((t) => h("p", null, t)),
          h("nav", { class: "bp-pager", "aria-label": "Outros temas" },
            ant ? h("a", { href: "#tema/" + (i - 1) }, "Anterior: " + ant[0]) : h("span"),
            prox ? h("a", { href: "#tema/" + (i + 1) }, "Próximo: " + prox[0]) : h("span"))));
      return;
    }
    box.replaceChildren(
      h("header", { class: "page-head" },
        h("h1", { class: "page-title" }, "Boas práticas para o dia a dia"),
        h("p", { class: "muted page-lede" }, "Seis temas curtos sobre alimentação, movimento, água e sono. Leitura de poucos minutos, sem promessas milagrosas.")),
      h("ul", { class: "bp-index" }, TOPICOS.map((t, j) => h("li", null,
        h("a", { href: "#tema/" + j },
          h("img", { src: "assets/topicos/" + SVG_TEMAS[j] + ".svg", alt: "", width: 96, height: 96, loading: "lazy" }),
          h("span", null, h("h2", null, t[0]), h("p", null, t[1])))))));
  }

  /* ---------- ENTRAR ---------- */
  function initEntrar() {
    const loginForm = $("#loginForm");
    const cadForm = $("#cadForm");
    const authMsgEl = $("#authMsg");
    const btnCriar = $("#btnCriarConta");
    const btnVoltar = $("#btnVoltarLogin");

    function authMsg(texto) {
      authMsgEl.textContent = texto || "";
      authMsgEl.hidden = !texto;
    }
    function colocarAuthMsg() {
      const ativo = loginForm.hidden ? cadForm : loginForm;
      const btn = ativo.querySelector('button[type="submit"]');
      if (authMsgEl && btn && authMsgEl.parentElement !== ativo) btn.before(authMsgEl);
    }
    function setAuthTab(tab) {
      $$("[data-auth-tab]").forEach((x) => {
        const on = x.dataset.authTab === tab;
        x.classList.toggle("is-on", on);
        x.setAttribute("aria-selected", on ? "true" : "false");
      });
      loginForm.hidden = tab !== "entrar";
      cadForm.hidden = tab !== "criar";
      colocarAuthMsg();
      authMsg("");
    }
    $$("[data-auth-tab]").forEach((b) => b.addEventListener("click", () => {
      setAuthTab(b.dataset.authTab);
    }));
    if (btnCriar) btnCriar.addEventListener("click", () => setAuthTab("criar"));
    if (btnVoltar) btnVoltar.addEventListener("click", () => setAuthTab("entrar"));

    function validaEmail(v) { return /[^@\s]+@[^@\s]+\.[^@\s]+/.test(v); }
    function validaSenha(v) { return v.length >= 6; }

    function configurarCampo(input, errId, valida, msg) {
      const err = document.getElementById(errId);
      if (!input || !err) return;
      input.addEventListener("blur", () => {
        input.removeAttribute("aria-invalid");
        err.hidden = true;
        if (!input.value) return;
        if (!valida(input.value)) {
          input.setAttribute("aria-invalid", "true");
          err.textContent = msg;
          err.hidden = false;
        }
      });
      input.addEventListener("input", () => {
        input.removeAttribute("aria-invalid");
        err.hidden = true;
        authMsg("");
      });
    }
    configurarCampo(loginForm.email, "erroLoginEmail", validaEmail, "Informe um e-mail válido, com @ e domínio (ex.: nome@exemplo.com).");
    configurarCampo(loginForm.senha, "erroLoginSenha", validaSenha, "A senha precisa de pelo menos 6 caracteres.");
    configurarCampo(cadForm.email, "erroCadEmail", validaEmail, "Informe um e-mail válido, com @ e domínio (ex.: nome@exemplo.com).");
    configurarCampo(cadForm.senha, "erroCadSenha", validaSenha, "A senha precisa de pelo menos 6 caracteres.");

    [loginForm, cadForm].forEach((form) => {
      form.addEventListener("input", () => authMsg(""));
    });

    function instalarToggle(btnId, inputId) {
      const btn = document.getElementById(btnId);
      const input = document.getElementById(inputId);
      if (!btn || !input) return;
      btn.addEventListener("click", () => {
        const mostrando = input.type === "text";
        input.type = mostrando ? "password" : "text";
        btn.setAttribute("aria-pressed", mostrando ? "false" : "true");
        btn.setAttribute("aria-label", mostrando ? "Mostrar senha" : "Ocultar senha");
      });
    }
    instalarToggle("toggleLoginSenha", "loginSenha");
    instalarToggle("toggleCadSenha", "cadSenha");

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      authMsg("");
      const email = loginForm.email.value.trim().toLowerCase();
      const senha = loginForm.senha.value;
      const users = store.get(KEYS.users, {});
      if (!users[email]) return authMsg("E-mail ou senha incorretos.");
      const hash = await hashSenha(email, senha);
      if (users[email].hash !== hash) return authMsg("E-mail ou senha incorretos.");
      store.set(KEYS.session, email);
      loginForm.senha.type = "password";
      loginForm.reset();
      atualizarCabecalho();
      location.hash = "#inicio";
    });
    cadForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      authMsg("");
      const nome = cadForm.nome.value.trim();
      const email = cadForm.email.value.trim().toLowerCase();
      const senha = cadForm.senha.value;
      if (!nome || !validaEmail(email) || !validaSenha(senha)) return authMsg("Preencha nome, um e-mail válido e uma senha de pelo menos 6 caracteres.");
      const users = store.get(KEYS.users, {});
      if (users[email]) return authMsg("Já existe uma conta com este e-mail.");
      users[email] = { nome, hash: await hashSenha(email, senha), cadastroEm: hoje() };
      store.set(KEYS.users, users);
      store.set(KEYS.session, email);
      cadForm.senha.type = "password";
      cadForm.reset();
      atualizarCabecalho();
      location.hash = "#calculadora";
    });
  }

  /* ---------- HISTÓRICO e conta ---------- */
  function initHistorico() {
    $("#limparHist").addEventListener("click", () => {
      const u = usuarioAtual();
      if (u && confirm("Apagar todo o histórico de IMC deste navegador?")) { store.set(KEYS.hist + u.email, []); renderHistorico(); }
    });
    $("#apagarConta").addEventListener("click", () => {
      const u = usuarioAtual();
      if (!u || !confirm("Apagar sua conta e o histórico deste navegador? Esta ação não pode ser desfeita.")) return;
      const users = store.get(KEYS.users, {});
      delete users[u.email];
      store.set(KEYS.users, users);
      store.del(KEYS.hist + u.email);
      store.del(KEYS.session);
      store.del(KEYS.imc);
      atualizarCabecalho();
      location.hash = "#inicio";
    });
    const btnLogout = $("#logoutBtn");
    if (btnLogout) btnLogout.addEventListener("click", () => {
      store.del(KEYS.session);
      store.del(KEYS.imc);
      atualizarCabecalho();
      location.hash = "#inicio";
    });
    const sbLogout = $("#sidebarLogoutBtn");
    if (sbLogout) sbLogout.addEventListener("click", () => {
      store.del(KEYS.session);
      store.del(KEYS.imc);
      atualizarCabecalho();
      location.hash = "#inicio";
    });
  }
  function renderHistorico() {
    const u = usuarioAtual();
    if (!u) return;
    const lista = historicoDe(u.email).slice().sort((a, b) => b.ts - a.ts);
    $("#histResumo").textContent = lista.length
      ? lista.length + (lista.length === 1 ? " cálculo salvo" : " cálculos salvos") + " neste navegador, do mais recente ao mais antigo."
      : "Nenhum cálculo salvo ainda. Use a calculadora de IMC para começar.";
    $("#histTabela").replaceChildren(...(lista.length
      ? lista.map((x) => h("tr", null,
          h("td", null, x.data), h("td", null, fmt(x.peso, 1) + " kg"), h("td", null, x.altura + " cm"),
          h("td", null, fmt(x.imc, 1)), h("td", null, FAIXAS[x.chave].nome)))
      : [h("tr", null, h("td", { colspan: 5, class: "muted" }, "Sem registros."))]));
  }

  /* ---------- menu e tabela de rotas ---------- */
  const RENDER = {
    inicio: renderInicio,
    aprender: renderAprender,
    frutas: renderFrutas,
    pratos: renderPratos,
    bebidas: renderBebidas,
    calculadora: renderCalc,
    treinos: renderTreinos,
    "boas-praticas": renderBoasPraticas,
    entrar: () => {},
    historico: renderHistorico
  };

  /* ---------- tema ---------- */
  const TEMA_KEY = "healthmeta_tema";
  const mqEscuro = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function aplicarTema(pref) {
    const escuro = pref === "dark" || (pref === "system" && mqEscuro && mqEscuro.matches);
    document.documentElement.setAttribute("data-theme", escuro ? "dark" : "light");
  }
  function initTema() {
    const headerBtn = $("#themeToggleHeader");
    const sidebarBtn = $("#themeToggleSidebar");
    let pref = store.get(TEMA_KEY, "light");
    if (pref !== "dark" && pref !== "light") pref = "light";
    document.documentElement.setAttribute("data-theme", pref);
    [headerBtn, sidebarBtn].forEach((b) => {
      if (!b) return;
      b.setAttribute("aria-pressed", pref === "dark");
      const t = b.querySelector(".theme-toggle-thumb");
      if (t) { t.style.transform = pref === "dark" ? "translateX(20px)" : "translateX(0)"; t.style.background = pref === "dark" ? "#93c5fd" : "var(--pine)"; }
    });
    function aplicar(next) {
      document.documentElement.setAttribute("data-theme", next);
      const lbl = $("#themeCurrent") || $("#sidebarThemeCurrent");
      if (lbl) lbl.textContent = next === "dark" ? "Escuro" : "Claro";
      [headerBtn, sidebarBtn].forEach((b) => {
        if (!b) return;
        b.setAttribute("aria-pressed", next === "dark");
        const t = b.querySelector(".theme-toggle-thumb");
        if (t) { t.style.transform = next === "dark" ? "translateX(20px)" : "translateX(0)"; t.style.background = next === "dark" ? "#93c5fd" : "var(--pine)"; }
      });
    }
    if (headerBtn) headerBtn.addEventListener("click", () => { const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"; aplicar(next); store.set(TEMA_KEY, next); });
    if (sidebarBtn) sidebarBtn.addEventListener("click", () => { const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"; aplicar(next); store.set(TEMA_KEY, next); });
  }

  /* ---------- SIDEBAR DE PERFIL ---------- */
  function preencherSidebar() {
    const u = usuarioAtual();
    if (!u) return;
    const users = store.get(KEYS.users, {});
    const ud = users[u.email] || {};
    const nomeEl = $("#sidebarName");
    const emailEl = $("#sidebarEmail");
    const memberEl = $("#sidebarMember");
    const avatarEl = $("#sidebarAvatar");
    if (nomeEl) nomeEl.textContent = u.nome || u.email;
    if (emailEl) emailEl.textContent = u.email;
    if (memberEl) memberEl.textContent = ud.cadastroEm ? "Membro desde: " + ud.cadastroEm : "Membro desde: —";
    if (avatarEl) avatarEl.textContent = u.nome.trim().charAt(0).toUpperCase();

    const s = imcSalvo();
    const hist = historicoDe(u.email);
    const el = (id, v) => { const n = $(id); if (n) n.textContent = v; };
    let imcTexto = "—";
    if (s) {
      imcTexto = fmt(s.imc, 1);
      if (s.ts) imcTexto = imcTexto + " · " + new Date(s.ts).toLocaleDateString("pt-BR");
    }
    el("#sidebarStatImc", imcTexto);
    el("#sidebarStatCalculos", hist.length);
    el("#sidebarStatPratos", store.get(KEYS.meusPratos, []).length);
    el("#sidebarStatFavoritas", store.get(KEYS.favFrutas, []).length);
    const empty = $("#sidebarEmpty");
    if (empty) empty.hidden = hist.length > 0;
  }

  function init() {
    initTema();
    atualizarCabecalho();
    initFrutas();
    initPratos();
    initCalc();
    initTreinos();
    initEntrar();
    initHistorico();
    const nt = $("#nav-toggle");
    if (nt) {
      nt.addEventListener("click", () => {
        const abriu = !$("#siteNav").classList.contains("is-open");
        $("#siteNav").classList.toggle("is-open", abriu);
        nt.setAttribute("aria-expanded", abriu ? "true" : "false");
      });
    }
    window.addEventListener("hashchange", rotear);
    rotear();
  }

  window.usuarioAtual = usuarioAtual;
  window.preencherSidebar = preencherSidebar;

  try {
    init();
  } catch (err) {
    console.error(err);
    mostrarAviso("Não foi possível carregar todo o conteúdo. Recarregue a página e tente de novo.");
  }
})();
