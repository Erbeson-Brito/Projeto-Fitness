(function () {
  "use strict";

  // ---------- armazenamento local (sem banco de dados) ----------
  // Usado só neste navegador. Sem login, nada é salvo.
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* armazenamento indisponível */ }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch (e) { /* ignora */ }
    }
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // ---------- sessão ----------
  function usuarioAtual() {
    const email = store.get("healthmeta_session", null);
    if (!email) return null;
    const users = store.get("healthmeta_users", {});
    return users[email] ? { email, nome: users[email].nome } : null;
  }
  function historicoKey(email) { return "healthmeta_hist_" + email; }
  function getHistorico() {
    const u = usuarioAtual();
    return u ? store.get(historicoKey(u.email), []) : [];
  }
  function setHistorico(lista) {
    const u = usuarioAtual();
    if (u) store.set(historicoKey(u.email), lista);
  }

  // ---------- utilidades ----------
  function classificar(imc) {
    if (imc < 18.5) return "abaixo";
    if (imc < 25) return "normal";
    if (imc < 30) return "sobrepeso";
    return "obesidade";
  }
  function fmt(n, casas) {
    return Number(n).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
  }
  function dataHoje() {
    return new Date().toLocaleDateString("pt-BR");
  }
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) Object.entries(attrs).forEach(([k, v]) => {
      if (k === "class") node.className = v; else node.setAttribute(k, v);
    });
    (children || []).forEach((c) => {
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  }
  function lista(items) {
    return el("ul", { class: "lista" }, items.map((t) => el("li", null, [t])));
  }

  // ---------- rotas ----------
  const VIEWS = ["inicio", "aprender", "frutas", "pratos", "bebidas", "calculadora", "boas-praticas", "tema", "treinos", "entrar", "historico"];
  const IMAGENS_TEMA = ["alimentacao", "atividade", "treinos-casa", "academia", "hidratacao", "descanso"];
  const PROTEGIDAS = ["historico"];

  function mostrar(rota) {
    const [base, sub] = String(rota).split("/");
    if (base === "frutas") {
      if (sub && typeof FRUTAS !== "undefined" && FRUTAS.some((f) => f.id === sub)) { selecionarFruta(sub, false); }
      rota = "frutas";
    }
    if (base === "tema") {
      if (TOPICOS[Number(sub)]) { renderTema(Number(sub)); rota = "tema"; }
      else rota = "boas-praticas";
    }
    if (!VIEWS.includes(rota)) {
      // Âncora interna (ex.: #montador-titulo): não volta para a home.
      const alvo = document.getElementById(rota);
      if (alvo) {
        const viewAlvo = alvo.closest(".view");
        if (viewAlvo) {
          $$(".view").forEach((v) => v.classList.toggle("active", v === viewAlvo));
          $$(".menu a").forEach((a) => a.classList.toggle("ativo", a.getAttribute("href") === "#" + viewAlvo.id));
        }
        const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        alvo.scrollIntoView({ behavior: reduzir ? "auto" : "smooth", block: "start" });
        return;
      }
      rota = "inicio";
    }
    if (PROTEGIDAS.includes(rota) && !usuarioAtual()) {
      mostrarAviso("Entre na sua conta para ver o histórico.");
      rota = "entrar";
    }
    $$(".view").forEach((v) => v.classList.toggle("active", v.id === rota));
    const menuAtivo = rota === "tema" ? "boas-praticas" : rota;
    $$(".menu a").forEach((a) => a.classList.toggle("ativo", a.getAttribute("href") === "#" + menuAtivo));
    if (rota === "historico") renderHistorico();
    if (rota === "treinos") renderTreinos();
    if (rota === "inicio") renderUltimoIMC();
    window.scrollTo(0, 0);
  }
  function mostrarAviso(msg) {
    const box = $("#aviso-entrar");
    if (box) { box.textContent = msg; box.hidden = false; }
  }

  function msgAuthGlobal(texto) {
    const box = $("#aviso-entrar");
    if (box) { box.textContent = texto; box.hidden = false; }
  }

  // ---------- cabeçalho / sessão ----------
  function fecharPerfil() {
    const menu = $("#perfilMenu"), btn = $("#perfilBtn");
    if (!menu) return;
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
  }
  function atualizarCabecalho() {
    const u = usuarioAtual();
    $("#perfil").hidden = !u;
    $("#authLink").hidden = !!u;
    $("#logoutBtn").hidden = true;
    if (u) {
      const nome = (u.nome || u.email).trim();
      const ini = nome.split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
      const n = getHistorico().length;
      $("#perfilIni").textContent = ini;
      $("#perfilNome").textContent = nome.split(/\s+/)[0];
      $("#perfilNomeCompleto").textContent = nome;
      $("#perfilEmail").textContent = u.email;
      $("#perfilHist").textContent = n === 0 ? "Nenhum cálculo de IMC salvo ainda" : n + (n === 1 ? " cálculo de IMC salvo" : " cálculos de IMC salvos");
      fecharPerfil();
    }
    $$("[data-auth]").forEach((a) => { a.hidden = !u; });
    renderUltimoIMC();
    renderTreinos();
  }

  // ---------- calculadora ----------
  function lerNumero(id) {
    const v = String($("#" + id).value).replace(",", ".").trim();
    return v === "" ? NaN : Number(v);
  }
  function validar(peso, altura) {
    if (!(peso >= 20 && peso <= 300)) return "Informe um peso entre 20 e 300 kg.";
    if (!(altura >= 100 && altura <= 250)) return "Informe uma altura entre 100 e 250 cm.";
    return "";
  }

  function renderResultado(r) {
    const F = FAIXAS[r.chave];
    const box = $("#resultado");
    $("#resultado-vazio").hidden = true;
    box.hidden = false;
    box.innerHTML = "";

    const topo = el("section", { class: "resultado-topo card" }, [
      el("p", { class: "eyebrow" }, ["Seu IMC"]),
      el("p", { class: "imc-valor" }, [fmt(r.imc, 1)]),
      el("span", { class: "badge badge-" + F.cor }, [F.nome]),
      el("p", { class: "muted" }, ["Faixa de referência: " + F.faixa + " · Peso " + fmt(r.peso, 1) + " kg · Altura " + r.altura + " cm"]),
      el("div", { class: "escala" }, ["abaixo", "normal", "sobrepeso", "obesidade"].map((k, i) =>
        el("span", { class: "seg seg-" + i + (k === r.chave ? " seg-atual" : "") }, [FAIXAS[k].nome])
      ))
    ]);

    const fazer = el("section", { class: "card" }, [
      el("h2", null, ["O que fazer agora"]),
      el("ol", { class: "passos" }, F.acoes.map((t) => el("li", null, [t])))
    ]);

    const ganhar = el("section", { class: "banda-conteudo" }, [
      el("h2", null, ["Ganhar ou perder peso?"]),
      el("p", { class: "objetivo" }, [F.objetivo]),
      el("p", null, [F.ganhar])
    ]);

    const faixa = el("section", { class: "faixa card" }, [
      el("div", { class: "faixa-lateral faixa-" + F.cor }, [
        el("h2", null, [F.nome]),
        el("p", null, ["IMC " + F.faixa]),
        el("p", { class: "rotulo" }, ["Objetivo"]),
        el("p", null, [F.objetivo])
      ]),
      el("div", { class: "faixa-colunas" }, [
        el("div", null, [el("h3", null, ["Alimentação"]), lista(F.alimentacao)]),
        el("div", null, [el("h3", null, ["Treinos"]), lista(F.treinos)]),
        el("div", null, [el("h3", null, ["Atenção"]), el("p", null, [F.atencao])])
      ])
    ]);

    const aviso = el("p", { class: "aviso" }, [
      "O IMC não diferencia massa muscular de gordura e não substitui uma avaliação de saúde."
    ]);

    box.append(topo, fazer);
    const ganharFull = $("#ganhar-full");
    ganharFull.innerHTML = "";
    ganharFull.append(ganhar);
    ganharFull.hidden = false;
    const faixaFull = $("#faixa-full");
    faixaFull.innerHTML = "";
    faixaFull.append(faixa, aviso);
    faixaFull.hidden = false;

    if (usuarioAtual()) {
      const btn = el("button", { class: "btn btn-primary btn-bloco", type: "button" }, ["Salvar no histórico"]);
      btn.addEventListener("click", () => {
        const lista = getHistorico();
        lista.push({ data: dataHoje(), ts: Date.now(), peso: r.peso, altura: r.altura, imc: Number(r.imc.toFixed(1)), chave: r.chave });
        setHistorico(lista);
        renderUltimoIMC();
        btn.textContent = "Salvo no histórico ✓";
        btn.disabled = true;
      });
      box.append(btn);
    } else {
      box.append(el("p", { class: "nota" }, [
        "Este resultado aparece só nesta tela. Ao sair ou recarregar a página, ele some. ",
        el("a", { href: "#entrar" }, ["Entre na sua conta"]),
        " para salvar seu histórico."
      ]));
    }
  }

  function onCalcular(ev) {
    ev.preventDefault();
    const peso = lerNumero("peso");
    const altura = lerNumero("altura");
    const erro = validar(peso, altura);
    const msg = $("#erro-calc");
    if (erro) { msg.textContent = erro; msg.hidden = false; $("#resultado").hidden = true; $("#faixa-full").hidden = true; $("#ganhar-full").hidden = true; $("#resultado-vazio").hidden = false; return; }
    msg.hidden = true;

    const alturaM = altura / 100;
    const imc = peso / (alturaM * alturaM);
    const chave = classificar(imc);
    const r = { peso, altura, imc, chave };

    renderResultado(r);

    // guarda o último IMC (com ou sem login) p/ adaptar pratos e bebidas à faixa
    store.set("healthmeta_ultimo_imc", { chave, imc: Number(imc.toFixed(1)), peso, altura, ts: Date.now() });
    renderImcBanners(); aplicarFiltros(); montarBebidas();

    if (window.matchMedia("(max-width: 860px)").matches) {
      $("#resultado").scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  // ---------- início: último IMC salvo (só logado) ----------
  function renderUltimoIMC() {
    const box = $("#ultimo-imc");
    if (!box) return;
    const lista = getHistorico();
    if (!usuarioAtual() || lista.length === 0) { box.hidden = true; return; }
    const ult = lista.reduce((a, b) => (a.ts > b.ts ? a : b));
    box.hidden = false;
    box.innerHTML = "";
    box.append(
      el("p", { class: "eyebrow" }, ["Seu último IMC"]),
      el("p", { class: "imc-valor imc-pequeno" }, [fmt(ult.imc, 1)]),
      el("span", { class: "badge badge-" + FAIXAS[ult.chave].cor }, [FAIXAS[ult.chave].nome]),
      el("p", { class: "muted" }, ["Calculado em " + ult.data]),
      el("a", { class: "btn btn-outline", href: "#historico" }, ["Ver histórico"])
    );
  }

  // ---------- treinos: mesmo layout; logados veem exercícios pela faixa do IMC ----------
  let treinosOriginais = null;
  function renderTreinos() {
    const casa = $("#lista-casa"), acad = $("#lista-academia");
    if (!casa || !acad) return;
    if (!treinosOriginais) treinosOriginais = [casa.innerHTML, acad.innerHTML];
    const hist = usuarioAtual() ? getHistorico() : [];
    if (hist.length === 0) {
      casa.innerHTML = treinosOriginais[0]; acad.innerHTML = treinosOriginais[1];
      return;
    }
    const ult = hist.reduce((x, y) => (x.ts > y.ts ? x : y));
    const F = FAIXAS[ult.chave];
    const itens = (lst) => lst.map(([n, s]) => el("li", null, [el("strong", null, [n]), el("span", null, [s])]));
    casa.replaceChildren(...itens(F.casa));
    acad.replaceChildren(...itens(F.academia));
  }

  // ---------- histórico ----------
  function renderHistorico() {
    const box = $("#lista-historico");
    const lista = getHistorico().slice().sort((a, b) => b.ts - a.ts);
    box.innerHTML = "";
    if (lista.length === 0) {
      box.append(el("p", { class: "muted" }, ["Nenhum cálculo salvo ainda. Faça um cálculo na calculadora."]));
      return;
    }
    const tabela = el("table", { class: "tabela" }, [
      el("thead", null, [el("tr", null, ["Data", "Peso (kg)", "Altura (cm)", "IMC", "Faixa"].map((t) => el("th", null, [t])))]),
      el("tbody", null, lista.map((h) => el("tr", null, [
        el("td", null, [h.data]),
        el("td", null, [fmt(h.peso, 1)]),
        el("td", null, [String(h.altura)]),
        el("td", null, [fmt(h.imc, 1)]),
        el("td", null, [FAIXAS[h.chave].nome])
      ])))
    ]);
    box.append(tabela);
  }

  // ---------- login / cadastro (protótipo local) ----------
  function trocarAba(aba) {
    $$(".tab").forEach((t) => {
      const ativo = t.dataset.aba === aba;
      t.classList.toggle("ativo", ativo);
      t.setAttribute("aria-pressed", String(ativo));
    });
    $("#form-entrar").hidden = aba !== "entrar";
    $("#form-cadastrar").hidden = aba !== "cadastrar";
    $("#msg-auth").hidden = true;
  }
  function msgAuth(texto, ok) {
    const m = $("#msg-auth");
    m.textContent = texto; m.hidden = false; m.className = "msg " + (ok ? "ok" : "erro");
  }
  function onCadastrar(ev) {
    ev.preventDefault();
    const nome = $("#cad-nome").value.trim();
    const email = $("#cad-email").value.trim().toLowerCase();
    const senha = $("#cad-senha").value;
    if (!nome || !email.includes("@") || senha.length < 6) {
      msgAuth("Preencha nome, e-mail válido e uma senha com pelo menos 6 caracteres.", false); return;
    }
    const users = store.get("healthmeta_users", {});
    if (users[email]) { msgAuth("Já existe uma conta com este e-mail.", false); return; }
    users[email] = { nome, senha };
    store.set("healthmeta_users", users);
    store.set("healthmeta_session", email);
    ev.target.reset();
    atualizarCabecalho();
    mostrar("calculadora");
  }
  function onEntrar(ev) {
    ev.preventDefault();
    const email = $("#login-email").value.trim().toLowerCase();
    const senha = $("#login-senha").value;
    const users = store.get("healthmeta_users", {});
    if (!users[email] || users[email].senha !== senha) { msgAuth("E-mail ou senha incorretos.", false); return; }
    store.set("healthmeta_session", email);
    ev.target.reset();
    atualizarCabecalho();
    mostrar("inicio");
  }
  function onSair() {
    store.remove("healthmeta_session");
    store.remove("healthmeta_ultimo_imc");
    $("#resultado").hidden = true;
    $("#faixa-full").hidden = true; $("#ganhar-full").hidden = true;
    $("#resultado-vazio").hidden = false;
    atualizarCabecalho();
    mostrar("inicio");
  }

  // ---------- página de cada boa prática ----------
  function renderTema(i) {
    const box = $("#tema-conteudo");
    const [t, d, paragrafos] = TOPICOS[i];
    const cor = ["acc", "blue", "blue2", "dark", "blue", "blue2"][i];
    box.replaceChildren(
      el("a", { href: "#boas-praticas", class: "voltar" }, ["← Voltar para boas práticas"]),
      el("section", { class: "faixa-full" }, [
        el("section", { class: "faixa card" }, [
          el("div", { class: "faixa-lateral faixa-" + cor }, [
            el("img", { src: "assets/topicos/" + IMAGENS_TEMA[i] + ".svg", alt: "", width: "400", height: "240" }),
            el("h2", null, [t]),
            el("p", null, [d])
          ]),
          el("div", { class: "faixa-colunas" }, [
            el("div", null, paragrafos.map((p) => el("p", null, [p]))),
            el("p", { class: "aviso" }, ["Estas são orientações gerais. Para uma rotina individual, procure um profissional de saúde."])
          ])
        ])
      ])
    );
  }

  // ---------- conteúdo estático ----------
  function montarConteudoEstatico() {
    const topicos = $("#lista-topicos");
    TOPICOS.forEach(([t, d], i) => topicos.append(el("article", { class: "card topico" }, [
      el("img", { class: "topico-img", src: "assets/topicos/" + IMAGENS_TEMA[i] + ".svg", alt: "", width: "400", height: "240" }),
      el("h3", null, [t]),
      el("p", null, [d]),
      el("a", { href: "#tema/" + i, class: "link-topico" }, ["Saiba mais →"])
    ])));
    const frases = $("#lista-frases");
    FRASES.forEach((f) => frases.append(el("blockquote", { class: "frase" }, [f])));
  }

  // ---------- adaptação por IMC: pratos e bebidas conforme a faixa ----------
  function ultimoIMCInfo() {
    const u = usuarioAtual();
    if (u) {
      const h = getHistorico();
      if (h.length) { const ult = h.reduce((a, b) => (a.ts > b.ts ? a : b)); return { chave: ult.chave, imc: ult.imc }; }
    }
    const s = store.get("healthmeta_ultimo_imc", null);
    return s && s.chave ? s : null;
  }
  const GUIA_FAIXA = {
    abaixo: "Prioridade para pratos energéticos e proteicos (ganhar peso com segurança) e bebidas com calorias úteis, como smoothie de banana e água de coco.",
    normal: "Pratos equilibrados e bebidas do dia a dia em destaque — o objetivo é manter o que funciona.",
    sobrepeso: "Pratos mais leves e proteicos sobem no topo, assim como bebidas de poucas calorias (água aromatizada, hibisco, chás e café sem açúcar).",
    obesidade: "Versões mais leves e proteicas sobem no topo, com bebidas de poucas calorias. Isto é orientação geral: procure acompanhamento de médico e nutricionista para um plano individual."
  };
  function scorePrato(p, chave) {
    if (!chave) return 0;
    if (chave === "abaixo") return (p.kcal >= 580 ? 2 : 0) + (p.proteina >= 35 ? 1 : 0) - (p.kcal < 450 ? 1 : 0);
    if (chave === "normal") return ((p.kcal >= 450 && p.kcal <= 650) ? 1 : 0) + (p.proteina >= 25 ? 1 : 0);
    if (chave === "sobrepeso") return (p.kcal <= 560 ? 2 : 0) + (p.proteina >= 30 ? 1 : 0) + (p.gordura <= 20 ? 1 : 0) - (p.kcal > 620 ? 2 : 0);
    return (p.kcal <= 530 ? 2 : 0) + (p.proteina >= 30 ? 1 : 0) + (p.gordura <= 18 ? 1 : 0) - (p.kcal > 600 ? 2 : 0); // obesidade
  }
  function recomendadoPrato(p, chave) {
    if (!chave) return false;
    const limiar = chave === "abaixo" || chave === "sobrepeso" ? 3 : chave === "normal" ? 2 : 3;
    return scorePrato(p, chave) >= limiar;
  }
  const BEBIDAS_LEVES = ["agua-aromatizada", "cha-hibisco", "cha-verde", "cafe", "suco-verde"];
  const BEBIDAS_CALORICAS = ["smoothie-banana", "agua-coco", "suco-laranja"];
  function scoreBebida(b, chave) {
    if (!chave || b.id === "refrigerante") return chave ? -3 : 0;
    const leve = BEBIDAS_LEVES.includes(b.id), calorica = BEBIDAS_CALORICAS.includes(b.id);
    if (chave === "abaixo") return calorica ? 2 : 1;
    if (chave === "normal") return leve ? 2 : 1;
    if (chave === "sobrepeso") return leve ? 3 : -1;
    return leve ? 3 : -2; // obesidade
  }
  function recomendadoBebida(b, chave) { return !!chave && b.id !== "refrigerante" && scoreBebida(b, chave) >= 2; }
  function renderImcBanners() {
    const info = ultimoIMCInfo();
    ["imc-banner-pratos", "imc-banner-bebidas"].forEach((id) => {
      const box = document.getElementById(id); if (!box) return;
      box.innerHTML = "";
      if (info && FAIXAS[info.chave]) {
        const ehBebida = id.includes("bebidas");
        box.append(el("div", { class: "card imc-banner" }, [
          el("strong", null, ["Seu IMC: " + fmt(info.imc, 1) + " · " + FAIXAS[info.chave].nome]),
          el("p", null, [(ehBebida ? "Bebidas reordenadas" : "Pratos reordenados") + " para a sua faixa. " + GUIA_FAIXA[info.chave] + " "]),
          el("a", { href: "#calculadora", class: "link-topico" }, ["Recalcular o IMC →"])
        ]));
      } else {
        box.append(el("div", { class: "card imc-banner neutro" }, [
          el("strong", null, ["Personalize pela sua faixa de IMC"]),
          el("p", null, ["Depois de calcular o IMC, os pratos e bebidas abaixo são reordenados e sinalizados conforme a sua faixa — sem custo e sem cadastro. "]),
          el("a", { href: "#calculadora", class: "btn btn-primary btn-sm" }, ["Calcular meu IMC →"])
        ]));
      }
    });
  }

  // ---------- aprender: conceitos de alimentação ----------
  let conceitoAtual = typeof CONCEITOS !== "undefined" ? 0 : 0;
  function nomeConceito(id) { const c = (typeof CONCEITOS !== "undefined" ? CONCEITOS : []).find((x) => x.id === id); return c ? c.nome : id; }
  function renderConceitoDetalhe() {
    const box = $("#conceito-detalhe"); if (!box || typeof CONCEITOS === "undefined") return;
    const c = CONCEITOS[conceitoAtual] || CONCEITOS[0];
    const status = $("#conceito-status");
    if (status) status.textContent = "Conceito selecionado: " + c.nome;
    $$("#conceitos-nav .chip-btn").forEach((b, i) => {
      const ativo = i === conceitoAtual;
      b.classList.toggle("ativo", ativo);
      b.setAttribute("aria-pressed", String(ativo));
    });
    box.innerHTML = "";
    box.append(el("article", { class: "card conceito-detalhe" }, [
      el("div", { class: "conceito-principal" }, [
        el("span", { class: "kpi" }, [c.macro]),
        el("h2", null, [c.nome + " — " + c.tag.toLowerCase()]),
        el("h3", null, ["O que é?"]),
        el("p", null, [c.oQueE]),
        el("h3", null, ["Para que serve no seu corpo"]),
        lista(c.servePara),
        el("p", { class: "aviso", style: "margin-top:14px" }, ["💡 Dica prática: " + c.dica])
      ]),
      el("div", { class: "conceito-lateral" }, [
        el("h3", null, ["Onde encontrar"]),
        lista(c.ondeEncontrar),
        el("p", { class: "exemplo" }, [el("strong", null, ["No seu prato: "]), c.exemplo])
      ])
    ]));
  }
  function cardConceito(c, i) {
    const btn = el("button", { class: "card dica conceito-card", type: "button" }, [
      el("p", { class: "macrocmd" }, [c.macro]),
      el("h3", null, [c.nome]),
      el("p", null, [c.resumo]),
      el("span", { class: "link-topico" }, ["Explorar conceito →"])
    ]);
    btn.addEventListener("click", () => { conceitoAtual = i; renderConceitoDetalhe(); mostrar("aprender"); window.scrollTo({ top: 0, behavior: "smooth" }); });
    return btn;
  }
  function montarConceitos() {
    if (typeof CONCEITOS === "undefined") return;
    const nav = $("#conceitos-nav");
    if (nav) {
      nav.innerHTML = "";
      CONCEITOS.forEach((c, i) => {
        const b = el("button", { class: "chip-btn" + (i === conceitoAtual ? " ativo" : ""), type: "button", "aria-pressed": String(i === conceitoAtual) }, [c.nome]);
        b.addEventListener("click", () => { conceitoAtual = i; renderConceitoDetalhe(); });
        nav.append(b);
      });
    }
    renderConceitoDetalhe();
    const grid = $("#conceitos-grid");
    if (grid) { grid.innerHTML = ""; CONCEITOS.forEach((c, i) => grid.append(cardConceito(c, i))); }
    const dest = $("#conceitos-destaque");
    if (dest) { dest.innerHTML = ""; [0, 1, 3].forEach((i) => dest.append(cardConceito(CONCEITOS[i], i))); }
    liberarSkel("conceitos-grid"); liberarSkel("conceitos-destaque"); liberarSkel("conceito-detalhe");
  }

  // ---------- pratos: explorar, filtrar, favoritar, detalhar ----------
  function getFavs() { return store.get("healthmeta_pratos_fav", []); }
  function toggleFav(id) {
    let favs = getFavs();
    favs = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id];
    store.set("healthmeta_pratos_fav", favs);
    aplicarFiltros();
  }
  function macroBarraHTML(p) {
    const pk = p.proteina * 4, ck = p.carboidrato * 4, gk = p.gordura * 9;
    const t = pk + ck + gk || 1;
    const barra = el("div", { class: "macro-barra" }, []);
    barra.append(
      el("i", { style: "width:" + Math.round(pk / t * 100) + "%;background:var(--navy)" }),
      el("i", { style: "width:" + Math.round(ck / t * 100) + "%;background:#C9BFA6" }),
      el("i", { style: "width:" + Math.round(gk / t * 100) + "%;background:var(--red)" })
    );
    return [barra, el("div", { class: "macro-legenda" }, [
      el("span", null, ["P ", el("b", null, [p.proteina + "g"])]),
      el("span", null, ["C ", el("b", null, [p.carboidrato + "g"])]),
      el("span", null, ["G ", el("b", null, [p.gordura + "g"])]),
      el("span", null, [el("b", null, [p.kcal + " kcal"])])
    ])];
  }
  // skeleton: revela a imagem só quando ela termina de carregar (fade-in suave)
  function fadeInImg(img) {
    if (!img) return;
    const done = () => img.classList.add("loaded");
    if (img.complete && img.naturalWidth > 0) done();
    else { img.addEventListener("load", done); img.addEventListener("error", done); }
  }
  function liberarSkel(id) { const n = document.getElementById(id); if (n) n.setAttribute("aria-busy", "false"); }

  function cardPrato(p, rec) {
    const fav = getFavs().includes(p.id);
    const topo = p.foto
      ? el("div", { class: "prato-foto-wrap" }, [
          el("img", { class: "prato-foto", src: p.foto, alt: "Foto de " + p.nome, loading: "lazy" }),
          el("span", { class: "tag" }, [p.kcal + " kcal"])
        ])
      : el("div", { class: "prato-visual-topo " + (p.cor || "g-default"), "data-cos": p.cozinha }, [
          el("span", { class: "tag", style: "background:#fff" }, [p.kcal + " kcal"])
        ]);
    fadeInImg(topo.querySelector("img"));
    const verBtn = el("button", { class: "btn btn-primary btn-sm", type: "button" }, ["Ver receita"]);
    verBtn.addEventListener("click", () => abrirPrato(p.id));
    const favBtn = el("button", { class: "fav-btn" + (fav ? " ativo" : ""), type: "button", "aria-label": fav ? "Desfavoritar" : "Favoritar" }, [fav ? "♥" : "♡"]);
    favBtn.addEventListener("click", () => toggleFav(p.id));
    const corpo = el("div", { class: "prato-corpo" }, [
      el("h3", null, [p.nome]),
      el("p", { class: "prato-meta" }, [p.cozinha + " · " + p.sabor + " · " + p.tempo + " min · " + p.dificuldade]),
      ...(rec ? [el("div", null, [el("span", { class: "tag-sm red" }, ["★ Recomendado para sua faixa de IMC"])])] : []),
      el("div", { class: "tags" }, p.tags.map((t) => el("span", { class: "tag-sm" }, [t]))),
      ...(p.ref ? [el("span", { class: "ref-chip" }, ["★ " + p.ref])] : []),
      ...macroBarraHTML(p),
      el("div", { class: "prato-acoes" }, [verBtn, favBtn])
    ]);
    return el("article", { class: "card prato-card" }, [topo, corpo]);
  }
  function restricoesAtivas() {
    return Array.from(document.querySelectorAll("#filtro-restricoes .chip-check.ativo")).map((b) => b.dataset.r);
  }
  function aplicarFiltros() {
    const grid = $("#pratos-grid"); if (!grid || typeof PRATOS === "undefined") return;
    const busca = ($("#filtro-busca") ? $("#filtro-busca").value : "").toLowerCase().trim();
    const cozinha = $("#filtro-cozinha") ? $("#filtro-cozinha").value : "";
    const tempo = $("#filtro-tempo") ? Number($("#filtro-tempo").value) : 0;
    const restrs = restricoesAtivas();
    const favs = getFavs();
    const filtrados = PRATOS.filter((p) => {
      if (cozinha && p.cozinha !== cozinha) return false;
      if (tempo && p.tempo > tempo) return false;
      const ativas = restrs.filter((r) => r !== "favoritos");
      if (!ativas.every((r) => p.restricoes.includes(r))) return false;
      if (restrs.includes("favoritos") && !favs.includes(p.id)) return false;
      if (busca) {
        const texto = (p.nome + " " + p.cozinha + " " + p.sabor + " " + p.ingredientes.join(" ")).toLowerCase();
        if (!busca.split(/\s+/).every((w) => texto.includes(w))) return false;
      }
      return true;
    });
    const infoI = ultimoIMCInfo(); const chaveI = infoI ? infoI.chave : null;
    if (chaveI) filtrados.sort((a, b) => scorePrato(b, chaveI) - scorePrato(a, chaveI));
    grid.innerHTML = "";
    if (!filtrados.length) {
      grid.append(el("div", { class: "card vazio-filtros" }, [
        el("h3", null, ["Nenhum prato com esses filtros"]),
        el("p", null, ["Tente outra cozinha, aumente o tempo ou limpe as restrições — ou monte o seu prato aqui embaixo."]),
        el("a", { class: "btn btn-primary btn-sm", href: "#montador-titulo" }, ["Montar meu prato"])
      ]));
    } else {
      filtrados.forEach((p) => grid.append(cardPrato(p, recomendadoPrato(p, chaveI))));
    }
    const cont = $("#pratos-contagem");
    if (cont) cont.textContent = filtrados.length + " de " + PRATOS.length + " pratos" + (getFavs().length ? " · ♥ " + getFavs().length + " favorito(s)" : "");
    const dest = $("#pratos-destaque");
    if (dest && filtrados.length) {
      dest.innerHTML = "";
      const destaques = chaveI
        ? [...PRATOS].sort((a, b) => scorePrato(b, chaveI) - scorePrato(a, chaveI)).slice(0, 3)
        : PRATOS.filter((p) => ["harvest-bowl", "frango-brasil", "salmao-med"].includes(p.id));
      destaques.forEach((p) => dest.append(cardPrato(p, recomendadoPrato(p, chaveI))));
    }
    liberarSkel("pratos-grid"); liberarSkel("pratos-destaque");
  }
  function abrirPrato(id) {
    if (typeof PRATOS === "undefined") return;
    const p = PRATOS.find((x) => x.id === id); if (!p) return;
    const dialog = $("#prato-dialog"); const box = $("#prato-dialog-conteudo"); if (!dialog || !box) return;
    const fav = getFavs().includes(p.id);
    const fechar = el("button", { class: "btn btn-outline btn-sm fechar", type: "button" }, ["Fechar ✕"]);
    fechar.addEventListener("click", () => dialog.close());
    const favBtn = el("button", { class: "btn btn-sm " + (fav ? "btn-primary" : "btn-outline"), type: "button" }, [fav ? "♥ Favoritado" : "♡ Favoritar"]);
    favBtn.addEventListener("click", () => { toggleFav(p.id); dialog.close(); });
    box.innerHTML = "";
    box.append(
      fechar,
      ...(p.foto ? [el("img", { class: "prato-dialog-foto", src: p.foto, alt: "Foto de " + p.nome })] : []),
      el("p", { class: "eyebrow" }, [p.cozinha + " · " + p.sabor]),
      el("h2", { id: "dialog-titulo" }, [p.nome]),
      el("p", { class: "muted" }, [p.tempo + " min · " + p.dificuldade + " · " + p.kcal + " kcal aprox. por porção"]),
      el("div", { class: "tags", style: "margin-bottom:12px" }, p.tags.map((t) => el("span", { class: "tag-sm" }, [t]))),
      ...(p.ref ? [el("p", null, [el("span", { class: "ref-chip" }, ["★ Inspiração: " + p.ref])])] : []),
      ...macroBarraHTML(p),
      el("h3", { style: "margin-top:18px" }, ["Ingredientes"]),
      lista(p.ingredientes),
      el("h3", { style: "margin-top:16px" }, ["Modo de preparo"]),
      el("ol", { class: "passos" }, p.preparo.map((t) => el("li", null, [t]))),
      el("h3", { style: "margin-top:16px" }, ["Conceitos neste prato"]),
      el("div", { class: "tags" }, p.conceitos.map((cid) => {
        const l = el("a", { class: "tag-sm red", href: "#aprender" }, [nomeConceito(cid) + " →"]);
        l.addEventListener("click", () => { const i = CONCEITOS.findIndex((c) => c.id === cid); if (i >= 0) { conceitoAtual = i; renderConceitoDetalhe(); } dialog.close(); });
        return l;
      })),
      el("p", { class: "nota", style: "margin-top:14px" }, ["Valores aproximados por porção, para aprendizado e comparação. Ajuste porções ao seu contexto."]),
      el("div", { class: "acoes" }, [favBtn, el("a", { class: "btn btn-navy btn-sm", href: "#montador-titulo", onclick: "document.getElementById('prato-dialog').close()" }, ["Montar versão minha →"])])
    );
    fadeInImg(box.querySelector(".prato-dialog-foto"));
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
  }

  // ---------- montador de prato ----------
  let montadorEscolha = {};
  function montadorDefaults() {
    montadorEscolha = {};
    if (typeof MONTE_GRUPOS === "undefined") return;
    MONTE_GRUPOS.forEach((g) => { montadorEscolha[g.id] = g.id === "gordura" ? Math.max(0, g.opcoes.length - 1) : 0; });
  }
  function totaisMontador() {
    const t = { kcal: 0, p: 0, c: 0, g: 0, itens: [] };
    if (typeof MONTE_GRUPOS === "undefined") return t;
    MONTE_GRUPOS.forEach((grupo) => {
      const op = grupo.opcoes[montadorEscolha[grupo.id]];
      if (!op || op.kcal === 0) return;
      t.kcal += op.kcal; t.p += op.p; t.c += op.c; t.g += op.g; t.itens.push(op.nome);
    });
    return t;
  }
  function atualizarResumo() {
    const t = totaisMontador();
    const set = (sel, v) => { const n = $(sel); if (n) n.textContent = v; };
    set("#tot-kcal", t.kcal); set("#tot-p", t.p + " g"); set("#tot-c", t.c + " g"); set("#tot-g", t.g + " g");
    const ul = $("#resumo-lista");
    if (ul) { ul.innerHTML = ""; t.itens.forEach((n) => ul.append(el("li", null, [n]))); }
    const nomeInput = $("#nome-meu-prato");
    set("#resumo-nome-mini", (nomeInput && nomeInput.value.trim()) || "Meu prato");
  }
  function renderMontador() {
    const box = $("#montador-grupos"); if (!box || typeof MONTE_GRUPOS === "undefined") return;
    box.innerHTML = "";
    MONTE_GRUPOS.forEach((grupo, gi) => {
      const ops = el("div", { class: "opcoes", role: "group", "aria-label": grupo.titulo });
      grupo.opcoes.forEach((op, oi) => {
        const b = el("button", { class: "opcao" + (montadorEscolha[grupo.id] === oi ? " ativo" : ""), type: "button", "aria-pressed": String(montadorEscolha[grupo.id] === oi) }, [
          op.nome,
          el("small", null, [op.kcal ? op.kcal + " kcal · P" + op.p + " C" + op.c + " G" + op.g : "sem calorias"])
        ]);
        b.addEventListener("click", () => {
          montadorEscolha[grupo.id] = oi;
          ops.querySelectorAll(".opcao").forEach((btn, bi) => {
            btn.classList.toggle("ativo", bi === oi);
            btn.setAttribute("aria-pressed", String(bi === oi));
          });
          atualizarResumo();
        });
        ops.append(b);
      });
      box.append(el("div", { class: "grupo-monte" }, [
        el("h3", null, [el("span", { class: "num" }, [String(gi + 1)]), grupo.titulo + " ", el("span", { class: "muted pequeno", style: "font-weight:500" }, ["— " + grupo.ajuda])]),
        ops
      ]));
    });
    liberarSkel("montador-grupos");
  }
  function getMeusPratos() { return store.get("healthmeta_meus_pratos", []); }
  function renderMeusPratos() {
    const box = $("#meus-pratos-lista"); if (!box) return;
    const meus = getMeusPratos(); box.innerHTML = "";
    if (!meus.length) return;
    box.append(el("h2", { class: "secao-titulo" }, ["Meus pratos montados"]));
    meus.slice().reverse().forEach((m, revIdx) => {
      const idx = meus.length - 1 - revIdx;
      const remover = el("button", { class: "btn btn-outline btn-sm", type: "button" }, ["Remover"]);
      remover.addEventListener("click", () => { const l = getMeusPratos(); l.splice(idx, 1); store.set("healthmeta_meus_pratos", l); renderMeusPratos(); });
      box.append(el("div", { class: "meu-prato-item" }, [
        el("div", null, [el("strong", null, [m.nome]), el("small", null, [m.itens.join(" · ")])]),
        el("span", { class: "tag" }, [m.kcal + " kcal"]),
        remover
      ]));
    });
  }
  function salvarMeuPrato() {
    const t = totaisMontador();
    const input = $("#nome-meu-prato");
    const nome = (input && input.value.trim()) || ("Meu prato: " + t.itens.slice(0, 2).join(" + "));
    const lista = getMeusPratos();
    lista.push({ nome, itens: t.itens, kcal: t.kcal, p: t.p, c: t.c, g: t.g, ts: Date.now() });
    store.set("healthmeta_meus_pratos", lista);
    const msg = $("#msg-meu-prato");
    if (msg) msg.textContent = "✓ “" + nome + "” salvo abaixo. Bom apetite!";
    if (input) input.value = "";
    atualizarResumo(); renderMeusPratos();
  }
  function montarPratosUI() {
    if (typeof PRATOS === "undefined") return;
    const sel = $("#filtro-cozinha");
    if (sel) { [...new Set(PRATOS.map((p) => p.cozinha))].forEach((c) => sel.append(el("option", { value: c }, [c]))); }
    ["filtro-busca", "filtro-cozinha", "filtro-tempo"].forEach((id) => {
      const n = document.getElementById(id);
      if (n) n.addEventListener("input", aplicarFiltros);
    });
    $$("#filtro-restricoes .chip-check").forEach((b) => b.addEventListener("click", () => {
      b.setAttribute("aria-pressed", String(b.classList.toggle("ativo")));
      aplicarFiltros();
    }));
    const limpar = $("#limpar-filtros");
    if (limpar) limpar.addEventListener("click", () => {
      const b = $("#filtro-busca"); if (b) b.value = "";
      const c = $("#filtro-cozinha"); if (c) c.value = "";
      const t = $("#filtro-tempo"); if (t) t.value = "0"; $$("#filtro-restricoes .chip-check").forEach((x) => { x.classList.remove("ativo"); x.setAttribute("aria-pressed", "false"); }); aplicarFiltros();
    });
    montadorDefaults(); renderMontador(); atualizarResumo(); renderMeusPratos(); aplicarFiltros();
    const salvar = $("#salvar-meu-prato");
    if (salvar) salvar.addEventListener("click", salvarMeuPrato);
    const nomeInput = $("#nome-meu-prato");
    if (nomeInput) nomeInput.addEventListener("input", atualizarResumo);
    const dialog = $("#prato-dialog");
    if (dialog) dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  }

  // ---------- bebidas ----------
  function cardBebida(b, rec) {
    const nutri = el("div", { class: "bebida-nutri" }, [
      el("div", null, [el("b", null, [b.kcal]), el("span", null, [b.porcao])]),
      el("div", null, [el("b", null, [b.acucar]), el("span", null, ["açúcar"])]),
      el("div", null, [el("b", null, [b.cafeina]), el("span", null, ["cafeína"])])
    ]);
    const corpo = el("div", { class: "bebida-corpo" }, [
      el("span", { class: "tag" }, [b.tipo]),
      ...(rec ? [el("span", { class: "tag-sm red", style: "width:fit-content" }, ["★ Recomendada para sua faixa de IMC"])] : []),
      el("h3", null, [b.nome]),
      el("p", null, [b.resumo]),
      nutri,
      el("div", null, [el("strong", { style: "color:var(--navy)" }, ["Por que vale: "]), el("span", { class: "muted" }, [b.beneficios.join(" · ")])]),
      el("p", { class: "atencao" }, ["Atenção: " + b.atencao]),
      el("p", { class: "dica-beb" }, ["Dica: " + b.dica])
    ]);
    const partes = [];
    if (b.foto) partes.push(el("img", { class: "bebida-foto", src: b.foto, alt: "Foto de " + b.nome, loading: "lazy" }));
    partes.push(corpo);
    const card = el("article", { class: "card bebida-card" }, partes);
    fadeInImg(card.querySelector("img"));
    return card;
  }
  // veredito curto da tabela: 1ª frase do resumo (máx. ~90 caracteres) ou o tipo
  function vereditoBebida(b) {
    const resumo = String(b.resumo || "").trim();
    if (!resumo || resumo.length < 40) return b.tipo;
    let frase = resumo.split(". ")[0].trim();
    if (!/[.!?]$/.test(frase)) frase += ".";
    if (frase.length > 90) frase = frase.slice(0, 89).trimEnd() + "…";
    return frase;
  }
  function montarTabelaBebidas() {
    const corpo = document.getElementById("tabela-bebidas-corpo");
    if (!corpo || typeof BEBIDAS === "undefined") return;
    corpo.textContent = "";
    BEBIDAS.forEach((b) => {
      const tr = document.createElement("tr");
      [b.nome, b.porcao, b.kcal, b.acucar, b.cafeina, vereditoBebida(b)].forEach((valor) => {
        const td = document.createElement("td");
        td.textContent = valor;
        tr.appendChild(td);
      });
      corpo.appendChild(tr);
    });
  }
  function montarBebidas() {
    if (typeof BEBIDAS === "undefined") return;
    const info = ultimoIMCInfo(); const chave = info ? info.chave : null;
    const ordenadas = chave ? [...BEBIDAS].sort((a, b) => scoreBebida(b, chave) - scoreBebida(a, chave)) : [...BEBIDAS];
    const grid = $("#bebidas-grid");
    if (grid) { grid.innerHTML = ""; ordenadas.forEach((b) => grid.append(cardBebida(b, recomendadoBebida(b, chave)))); }
    const dest = $("#bebidas-destaque");
    if (dest) {
      dest.innerHTML = "";
      const destaques = chave
        ? ordenadas.filter((b) => b.id !== "refrigerante").slice(0, 3)
        : BEBIDAS.filter((b) => ["agua-aromatizada", "suco-verde", "cha-hibisco"].includes(b.id));
      destaques.forEach((b) => dest.append(cardBebida(b, recomendadoBebida(b, chave))));
    }
    liberarSkel("bebidas-grid"); liberarSkel("bebidas-destaque");
    montarTabelaBebidas();
  }

  // ---------- referências ----------
  function montarReferencias() {
    if (typeof REFERENCIAS === "undefined") return;
    const grid = $("#referencias-grid"); if (!grid) return;
    grid.innerHTML = "";
    REFERENCIAS.forEach((r) => {
      grid.append(el("article", { class: "card dica ref-card" }, [
        el("span", { class: "tag" }, [r.rotulo]),
        el("h3", null, [r.nome]),
        el("p", { class: "eyebrow", style: "color:var(--muted)" }, [r.org]),
        el("p", null, [r.texto]),
        el("a", { href: r.link, target: "_blank", rel: "noopener", class: "link-topico" }, ["Conhecer a fonte →"])
      ]));
    });
    liberarSkel("referencias-grid");
  }

  // ---------- frutas: escolher, comparar e calcular a porção ----------
  let frutaSelId = "banana";
  let frutaGramas = 118;
  let frutaCategoria = "todas";
  let frutaOrdem = "nome";
  const VD = { vitC: 45, potassio: 3500, folato: 240, calcio: 1000, ferro: 14 };
  function frutasDisponiveis() { return typeof FRUTAS !== "undefined" ? FRUTAS : []; }
  function frutaAtual() { return frutasDisponiveis().find((f) => f.id === frutaSelId) || frutasDisponiveis()[0]; }
  function getFrutaFavs() { return store.get("healthmeta_frutas_fav", []); }
  function toggleFrutaFav(id) {
    let favs = getFrutaFavs();
    favs = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id];
    store.set("healthmeta_frutas_fav", favs);
    renderFrutasGrid(); renderFrutaDetalhe();
  }
  function nomeCategoriaFruta(id) {
    const c = (typeof FRUTA_CATEGORIAS !== "undefined" ? FRUTA_CATEGORIAS : []).find((x) => x.id === id);
    return c ? c.nome : id;
  }
  function filtrarFrutas() {
    const buscaEl = $("#fruta-busca");
    const busca = buscaEl ? buscaEl.value.toLowerCase().trim() : "";
    const favs = getFrutaFavs();
    let listaFr = frutasDisponiveis().filter((f) => {
      if (frutaCategoria === "favoritas" && !favs.includes(f.id)) return false;
      if (frutaCategoria !== "todas" && frutaCategoria !== "favoritas" && !f.categorias.includes(frutaCategoria)) return false;
      if (busca && !(f.nome + " " + f.categorias.map(nomeCategoriaFruta).join(" ") + " " + f.beneficios.join(" ")).toLowerCase().includes(busca)) return false;
      return true;
    });
    const ord = {
      nome: (a, b) => a.nome.localeCompare(b.nome, "pt-BR"),
      "kcal-asc": (a, b) => a.kcal - b.kcal,
      "kcal-desc": (a, b) => b.kcal - a.kcal,
      fibra: (a, b) => b.fibra - a.fibra,
      vitc: (a, b) => b.vitC - a.vitC
    };
    listaFr = [...listaFr].sort(ord[frutaOrdem] || ord.nome);
    return listaFr;
  }
  function limparNum(n) { return (Math.round(n * 10) / 10).toLocaleString("pt-BR", { maximumFractionDigits: 1 }); }
  function cardFruta(f) {
    const fav = getFrutaFavs().includes(f.id);
    const sel = f.id === frutaSelId;
    const selBtn = el("button", { class: "fruta-card-sel", type: "button", "aria-pressed": String(sel) }, [
      el("img", { class: "fruta-foto", src: f.foto, alt: "Foto de " + f.nome.toLowerCase(), loading: "lazy" }),
      el("span", { class: "fruta-card-corpo" }, [
        el("span", { class: "fruta-card-nome" }, [f.nome]),
        el("span", { class: "fruta-card-kcal" }, [f.kcal + " kcal", el("small", null, [" / 100 g"])]),
        el("span", { class: "fruta-card-cat" }, [f.categorias.map(nomeCategoriaFruta).join(" · ")])
      ])
    ]);
    selBtn.addEventListener("click", () => selecionarFruta(f.id, true));
    fadeInImg(selBtn.querySelector("img"));
    const favBtn = el("button", {
      class: "fruta-card-fav" + (fav ? " on" : ""),
      type: "button",
      "aria-pressed": String(fav),
      "data-fid": f.id,
      "aria-label": (fav ? "Remover " : "Salvar ") + f.nome + (fav ? " dos favoritos" : " nos favoritos")
    }, [fav ? "♥" : "♡"]);
    favBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      toggleFrutaFav(f.id);
      const novo = document.querySelector('.fruta-card-fav[data-fid="' + f.id + '"]');
      if (novo) novo.focus();
    });
    return el("article", { class: "fruta-card" + (sel ? " ativo" : "") }, [selBtn, favBtn]);
  }
  function renderFrutasGrid() {
    const grid = $("#frutas-grid"); if (!grid) return;
    const listaFr = filtrarFrutas();
    grid.innerHTML = "";
    if (!listaFr.length) {
      grid.append(el("div", { class: "card vazio-filtros" }, [
        el("h3", null, ["Nenhuma fruta por aqui"]),
        el("p", null, ["Tente outra busca ou limpe o filtro de categoria."])
      ]));
    } else {
      listaFr.forEach((f) => grid.append(cardFruta(f)));
    }
    const cont = $("#frutas-contagem");
    if (cont) cont.textContent = listaFr.length + " de " + frutasDisponiveis().length + " frutas" + (getFrutaFavs().length ? " · ♥ " + getFrutaFavs().length + " favorita(s)" : "");
    $$("#fruta-categorias .chip-check").forEach((b) => {
      const ativo = b.dataset.c === frutaCategoria;
      b.classList.toggle("ativo", ativo);
      b.setAttribute("aria-pressed", String(ativo));
    });
  }
  function selecionarFruta(id, rolar) {
    const f = frutasDisponiveis().find((x) => x.id === id); if (!f) return;
    frutaSelId = id;
    frutaGramas = f.porcaoG;
    renderFrutasGrid(); renderFrutaDetalhe(); renderFrutaRanking();
    if (rolar) {
      const d = $("#fruta-detalhe");
      if (d && window.innerWidth <= 960) d.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  let ultimoAnuncioFruta = "";
  function anunciarFruta(f, fat) {
    const box = $("#fruta-resumo-vivo"); if (!box) return;
    const texto = frutaGramas + " g de " + f.nome.toLowerCase() + ": " + Math.round(f.kcal * fat) + " kcal, fibra " + limparNum(f.fibra * fat) + " g.";
    if (texto === ultimoAnuncioFruta) return;
    ultimoAnuncioFruta = texto;
    box.textContent = texto;
  }
  function atualizarNumerosFruta() {
    const box = $("#fruta-detalhe"); if (!box) return;
    const f = frutaAtual(); if (!f) return;
    const fat = frutaGramas / 100;
    const kcal = Math.round(f.kcal * fat);
    const carbos = f.c * fat;
    const cg = Math.round((f.ig * carbos) / 100);
    const cgRotulo = cg <= 10 ? "baixa" : cg <= 19 ? "moderada" : "alta";
    const pk = f.p * fat * 4, ck = carbos * 4, gk = f.g * fat * 9;
    const totMacro = pk + ck + gk || 1;
    const pct = (v) => Math.round((v / totMacro) * 100);
    const camin = Math.max(1, Math.round(kcal / 4.2));
    const boxes = box.querySelectorAll(".fruta-nutri-box b");
    const vals = [kcal + " kcal", limparNum(f.p * fat) + " g", limparNum(carbos) + " g", limparNum(f.g * fat) + " g", limparNum(f.fibra * fat) + " g", limparNum(f.acucar * fat) + " g"];
    boxes.forEach((bEl, i) => { if (vals[i]) bEl.textContent = vals[i]; });
    const bars = box.querySelectorAll(".fruta-macro-barra i");
    const widths = [pct(pk), pct(ck), pct(gk)];
    bars.forEach((bEl, i) => { if (widths[i] !== undefined) bEl.style.width = widths[i] + "%"; });
    const leg = box.querySelectorAll(".macro-legenda b");
    const legVals = [pct(pk) + "%", pct(ck) + "%", pct(gk) + "%"];
    leg.forEach((bEl, i) => { if (legVals[i]) bEl.textContent = legVals[i]; });
    const aguaP = box.querySelector(".fruta-detalhe-card > p.muted");
    if (aguaP) aguaP.textContent = "Água: " + limparNum(f.agua * fat) + " g de " + frutaGramas + " g · Carga glicêmica da porção: " + cg + " (" + cgRotulo + ") · Equivale a ≈" + camin + " min de caminhada moderada (adulto de 70 kg, estimativa).";
    const microsDados = [
      [f.vitC * fat, VD.vitC, "mg"], [f.potassio * fat, VD.potassio, "mg"],
      [f.folato * fat, VD.folato, "mcg"], [f.calcio * fat, VD.calcio, "mg"]
    ];
    box.querySelectorAll(".fruta-micro").forEach((mEl, i) => {
      const d = microsDados[i]; if (!d) return;
      const bEl = mEl.querySelector(".fruta-micro-topo b");
      const iEl = mEl.querySelector(".fruta-micro-barra i");
      if (bEl) bEl.textContent = limparNum(d[0]) + " " + d[2] + " (" + Math.round(d[0] / d[1] * 100) + "% VD)";
      if (iEl) iEl.style.width = Math.min(100, Math.round(d[0] / d[1] * 100)) + "%";
    });
    anunciarFruta(f, fat);
  }
  function renderFrutaDetalhe() {
    const box = $("#fruta-detalhe"); if (!box) return;
    const f = frutaAtual(); if (!f) return;
    const fat = frutaGramas / 100;
    const kcal = Math.round(f.kcal * fat);
    const carbos = f.c * fat;
    const cg = Math.round((f.ig * carbos) / 100);
    const cgRotulo = cg <= 10 ? "Baixa" : cg <= 19 ? "Moderada" : "Alta";
    const pk = f.p * fat * 4, ck = carbos * 4, gk = f.g * fat * 9;
    const totMacro = pk + ck + gk || 1;
    const pct = (v) => Math.round((v / totMacro) * 100);
    const fav = getFrutaFavs().includes(f.id);
    const favBtn = el("button", { class: "fav-btn" + (fav ? " ativo" : ""), type: "button", "aria-label": fav ? "Desfavoritar fruta" : "Favoritar fruta" }, [fav ? "♥" : "♡"]);
    favBtn.addEventListener("click", () => toggleFrutaFav(f.id));
    const range = el("input", { type: "range", id: "fruta-range", min: "10", max: "400", step: "5", value: String(frutaGramas), "aria-label": "Gramas da porção" });
    range.addEventListener("input", () => {
      frutaGramas = Number(range.value);
      const numEl = box.querySelector("#fruta-gramas");
      if (numEl) numEl.value = String(frutaGramas);
      atualizarNumerosFruta();
    });
    range.addEventListener("change", () => { frutaGramas = Number(range.value); renderFrutaDetalhe(); });
    const num = el("input", { type: "number", id: "fruta-gramas", min: "5", max: "600", step: "5", value: String(frutaGramas), "aria-label": "Gramas da porção" });
    num.addEventListener("change", () => {
      const v = Math.max(5, Math.min(600, Number(num.value) || f.porcaoG));
      frutaGramas = v; renderFrutaDetalhe();
    });
    const btn100 = el("button", { class: "tag-sm", type: "button" }, ["100 g"]);
    btn100.addEventListener("click", () => { frutaGramas = 100; renderFrutaDetalhe(); });
    const btnPadrao = el("button", { class: "tag-sm", type: "button" }, [f.porcaoRotulo + " (" + f.porcaoG + " g)"]);
    btnPadrao.addEventListener("click", () => { frutaGramas = f.porcaoG; renderFrutaDetalhe(); });
    const porcaoBtns = el("div", { class: "fruta-porcao-btns" }, [btn100, btnPadrao]);
    const nutriBox = (b, s) => el("div", { class: "fruta-nutri-box" }, [el("b", null, [b]), el("span", null, [s])]);
    const micros = [
      ["Vitamina C", f.vitC * fat, VD.vitC, "mg"],
      ["Potássio", f.potassio * fat, VD.potassio, "mg"],
      ["Folato", f.folato * fat, VD.folato, "mcg"],
      ["Cálcio", f.calcio * fat, VD.calcio, "mg"]
    ].map(([nomeM, v, vd, un]) =>
      el("div", { class: "fruta-micro" }, [
        el("div", { class: "fruta-micro-topo" }, [el("span", null, [nomeM]), el("b", null, [limparNum(v) + " " + un + " (" + Math.round(v / vd * 100) + "% VD)"])]),
        el("div", { class: "fruta-micro-barra" }, [el("i", { style: "width:" + Math.min(100, Math.round(v / vd * 100)) + "%" })])
      ])
    );
    const macroBarra = el("div", { class: "macro-barra fruta-macro-barra" }, [
      el("i", { style: "width:" + pct(pk) + "%;background:#2F7D4F" }),
      el("i", { style: "width:" + pct(ck) + "%;background:#D9A441" }),
      el("i", { style: "width:" + pct(gk) + "%;background:#E0312D" })
    ]);
    const camin = Math.max(1, Math.round(kcal / 4.2));
    box.innerHTML = "";
    box.append(el("article", { class: "card fruta-detalhe-card" }, [
      el("div", { class: "fruta-detalhe-topo" }, [
        el("img", { class: "fruta-detalhe-foto", src: f.foto, alt: "Foto de " + f.nome.toLowerCase() }),
        el("div", { class: "fruta-detalhe-titulo" }, [
          el("h2", null, [f.nome]),
          el("p", { class: "muted" }, [f.frase]),
          el("div", { class: "tags" }, [
            el("span", { class: "tag-sm" }, [f.categorias.map(nomeCategoriaFruta).join(" · ")]),
            el("span", { class: "tag-sm" }, ["Safra: " + f.safra]),
            el("span", { class: "tag-sm red" }, ["IG " + f.igRotulo + " (~" + f.ig + ")"])
          ])
        ]),
        favBtn
      ]),
      el("div", { class: "fruta-porcao" }, [
        el("div", { class: "fruta-porcao-label" }, [el("strong", null, ["Sua porção"]), el("span", { class: "muted pequeno" }, ["≈ " + f.porcaoRotulo])]),
        el("div", { class: "fruta-porcao-ctrl" }, [
          range,
          el("label", { class: "fruta-gramas-label" }, [num, el("span", null, ["g"])]),
          porcaoBtns
        ])
      ]),
      el("div", { class: "fruta-nutri-grid" }, [
        nutriBox(String(kcal) + " kcal", "energia"),
        nutriBox(limparNum(f.p * fat) + " g", "proteína"),
        nutriBox(limparNum(carbos) + " g", "carboidrato"),
        nutriBox(limparNum(f.g * fat) + " g", "gordura"),
        nutriBox(limparNum(f.fibra * fat) + " g", "fibra"),
        nutriBox(limparNum(f.acucar * fat) + " g", "açúcar natural")
      ]),
      el("h3", { class: "fruta-sub" }, ["De onde vêm as calorias?"]),
      macroBarra,
      el("div", { class: "macro-legenda" }, [
        el("span", null, ["Proteína ", el("b", null, [pct(pk) + "%"])]),
        el("span", null, ["Carboidrato ", el("b", null, [pct(ck) + "%"])]),
        el("span", null, ["Gordura ", el("b", null, [pct(gk) + "%"])])
      ]),
      el("p", { class: "muted pequeno", style: "margin-top:8px" }, [
        "Água: " + limparNum(f.agua * fat) + " g de " + frutaGramas + " g · Carga glicêmica da porção: " + cg + " (" + cgRotulo.toLowerCase() + ") · Equivale a ≈" + camin + " min de caminhada moderada (adulto de 70 kg, estimativa)."
      ]),
      el("h3", { class: "fruta-sub" }, ["Micronutrientes na porção"]),
      el("div", { class: "fruta-micros" }, micros),
      el("h3", { class: "fruta-sub" }, ["Por que vale a pena"]),
      el("ul", { class: "lista" }, f.beneficios.map((t) => el("li", null, [t]))),
      el("p", { class: "dica-beb" }, ["Como escolher e comer: " + f.dica]),
      el("p", { class: "atencao" }, ["Atenção: " + f.atencao]),
      el("p", { class: "nota" }, ["Valores aproximados por 100 g (TBCA/USDA), calculados para a sua porção. % VD = valores diários de referência para adultos (ANVISA). Não substitui orientação de nutricionista."]),
      el("div", { class: "acoes", style: "margin-top:10px" }, [
        el("a", { class: "btn btn-primary btn-sm", href: "#pratos" }, ["Ver pratos com frutas →"]),
        el("a", { class: "btn btn-outline btn-sm", href: "#bebidas" }, ["Comparar com bebidas →"])
      ])
    ]));
    anunciarFruta(f, fat);
    fadeInImg(box.querySelector("img"));
  }
  function renderFrutaRanking() {
    const box = $("#fruta-ranking"); if (!box) return;
    const ordenadas = [...frutasDisponiveis()].sort((a, b) => a.kcal - b.kcal);
    const max = Math.max(...ordenadas.map((f) => f.kcal), 1);
    box.innerHTML = "";
    ordenadas.forEach((f) => {
      const sel = f.id === frutaSelId;
      const row = el("button", { class: "ranking-row" + (sel ? " ativo" : ""), type: "button", "aria-pressed": String(sel) }, [
        el("img", { class: "ranking-foto", src: f.foto, alt: "", loading: "lazy" }),
        el("span", { class: "ranking-nome" }, [f.nome]),
        el("span", { class: "ranking-barra" }, [el("i", { style: "width:" + Math.max(6, Math.round(f.kcal / max * 100)) + "%;background:linear-gradient(90deg," + f.cor + ")" })]),
        el("b", { class: "ranking-kcal" }, [f.kcal + " kcal"])
      ]);
      row.addEventListener("click", () => selecionarFruta(f.id, true));
      fadeInImg(row.querySelector("img"));
      box.append(row);
    });
  }
  function montarFrutasDestaque() {
    const dest = $("#frutas-destaque"); if (!dest) return;
    dest.innerHTML = "";
    ["banana", "morango", "mamao", "abacate"].forEach((id) => {
      const f = frutasDisponiveis().find((x) => x.id === id); if (!f) return;
      const card = el("a", { class: "card fruta-destaque-card", href: "#frutas/" + id }, [
        el("img", { class: "fruta-destaque-foto", src: f.foto, alt: "Foto de " + f.nome.toLowerCase(), loading: "lazy" }),
        el("span", { class: "fruta-destaque-corpo" }, [
          el("h3", null, [f.nome]),
          el("p", null, [f.frase]),
          el("span", { class: "tag-sm red" }, [f.kcal + " kcal / 100 g · " + f.porcaoRotulo + " ≈ " + Math.round(f.kcal * f.porcaoG / 100) + " kcal"]),
          el("span", { class: "link-topico" }, ["Calcular minha porção →"])
        ])
      ]);
      fadeInImg(card.querySelector("img"));
      dest.append(card);
    });
  }
  function montarFrutas() {
    if (!frutasDisponiveis().length) return;
    const cats = $("#fruta-categorias");
    if (cats && !cats.children.length) {
      const mk = (id, nome) => {
        const b = el("button", { class: "chip-check" + (id === frutaCategoria ? " ativo" : ""), type: "button", "data-c": id, "aria-pressed": String(id === frutaCategoria) }, [nome]);
        b.addEventListener("click", () => { frutaCategoria = id; renderFrutasGrid(); });
        return b;
      };
      cats.append(mk("todas", "Todas"), mk("favoritas", "♥ Favoritas"));
      (typeof FRUTA_CATEGORIAS !== "undefined" ? FRUTA_CATEGORIAS : []).forEach((c) => cats.append(mk(c.id, c.nome)));
    }
    const busca = $("#fruta-busca");
    if (busca) busca.addEventListener("input", renderFrutasGrid);
    const ordem = $("#fruta-ordem");
    if (ordem) ordem.addEventListener("change", () => { frutaOrdem = ordem.value; renderFrutasGrid(); });
    const f0 = frutaAtual();
    if (f0) frutaGramas = f0.porcaoG;
    renderFrutasGrid(); renderFrutaDetalhe(); renderFrutaRanking(); montarFrutasDestaque();
    liberarSkel("frutas-grid"); liberarSkel("fruta-detalhe");
  }

  // ---------- inicialização ----------
  function iniciarApp() {
    montarConteudoEstatico();
    montarConceitos();
    montarFrutas();
    montarPratosUI();
    montarBebidas();
    montarReferencias();
    renderImcBanners();
    $("#form-calc").addEventListener("submit", onCalcular);
    $("#form-cadastrar").addEventListener("submit", onCadastrar);
    $("#form-entrar").addEventListener("submit", onEntrar);
    $("#logoutBtn").addEventListener("click", onSair);
    const pBtn = $("#perfilBtn"), pMenu = $("#perfilMenu");
    pBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const abrir = pMenu.hidden;
      pMenu.hidden = !abrir;
      pBtn.setAttribute("aria-expanded", String(abrir));
    });
    pMenu.addEventListener("click", (ev) => { if (ev.target.closest("a")) fecharPerfil(); });
    document.addEventListener("click", (ev) => { if (!$("#perfil").contains(ev.target)) fecharPerfil(); });
    document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && !pMenu.hidden) { fecharPerfil(); pBtn.focus(); } });
    $("#perfilSair").addEventListener("click", () => { fecharPerfil(); onSair(); });
    const dlgApagar = $("#apagar-dialog");
    $("#perfilApagar").addEventListener("click", () => {
      fecharPerfil();
      $("#form-apagar").reset();
      $("#erro-apagar").hidden = true;
      dlgApagar.showModal();
      $("#apagar-senha").focus();
    });
    $("#apagar-cancelar").addEventListener("click", () => dlgApagar.close());
    $("#form-apagar").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const u = usuarioAtual();
      const users = store.get("healthmeta_users", {});
      if (!u || !users[u.email]) { dlgApagar.close(); onSair(); return; }
      if (users[u.email].senha !== $("#apagar-senha").value) {
        const erro = $("#erro-apagar");
        erro.textContent = "Senha incorreta. Tente de novo."; erro.hidden = false;
        $("#apagar-senha").focus();
        return;
      }
      delete users[u.email];
      store.set("healthmeta_users", users);
      store.remove(historicoKey(u.email));
      store.remove("healthmeta_ultimo_imc");
      store.remove("healthmeta_session");
      dlgApagar.close();
      onSair();
      mostrar("entrar");
      msgAuthGlobal("Sua conta foi apagada deste navegador. Você pode criar uma nova quando quiser.");
    });
    $$(".tab").forEach((t) => t.addEventListener("click", () => trocarAba(t.dataset.aba)));
    const menuBtn = $("#menuBtn"), menuNav = $("#menuPrincipal");
    if (menuBtn && menuNav) {
      const menuAberto = () => menuNav.classList.contains("open");
      const definirMenu = (aberto) => {
        menuNav.classList.toggle("open", aberto);
        menuBtn.setAttribute("aria-expanded", String(aberto));
        menuBtn.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
        menuBtn.textContent = aberto ? "✕" : "☰";
      };
      const fecharMenu = (devolverFoco) => {
        if (!menuAberto()) return;
        definirMenu(false);
        if (devolverFoco) menuBtn.focus();
      };
      menuBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (menuAberto()) { fecharMenu(true); return; }
        definirMenu(true);
        const primeiro = Array.from(menuNav.querySelectorAll("a")).find((a) => !a.hidden);
        if (primeiro) primeiro.focus();
      });
      menuNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => fecharMenu(false)));
      document.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape" && menuAberto()) fecharMenu(true);
      });
      document.addEventListener("click", (ev) => {
        if (!menuAberto()) return;
        if (menuNav.contains(ev.target) || menuBtn.contains(ev.target)) return;
        fecharMenu(false);
      });
    }
    $("#limpar-historico").addEventListener("click", () => {
      if (confirm("Apagar todo o seu histórico?")) { setHistorico([]); renderHistorico(); renderUltimoIMC(); }
    });
    window.addEventListener("hashchange", () => mostrar(location.hash.replace("#", "") || "inicio"));
    atualizarCabecalho();
    mostrar(location.hash.replace("#", "") || "inicio");
  }

  document.addEventListener("DOMContentLoaded", () => {
    try {
      iniciarApp();
    } catch (erro) {
      // libera os esqueletos de todas as grades conhecidas para não deixar a página "carregando"
      [
        "conceitos-grid", "conceitos-destaque", "conceito-detalhe",
        "pratos-grid", "pratos-destaque", "montador-grupos",
        "bebidas-grid", "bebidas-destaque", "referencias-grid",
        "frutas-grid", "fruta-detalhe"
      ].forEach(liberarSkel);
      const boxErro = document.getElementById("erro-init");
      if (boxErro) boxErro.hidden = false;
      console.error(erro);
    }
  });
})();
