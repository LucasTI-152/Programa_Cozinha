/* =====================================================================
   CAMADA DE DADOS (DB)
   Funciona em dois modos automaticamente:
   - ONLINE  -> usa Supabase (sincroniza entre todos os aparelhos)
   - LOCAL   -> usa o navegador (localStorage), para testes
   Expõe window.DB com as mesmas funções nos dois modos.
   ===================================================================== */
(function () {
  const cfg = window.APP_CONFIG || {};
  const temSupabase =
    cfg.SUPABASE_URL &&
    cfg.SUPABASE_ANON_KEY &&
    cfg.SUPABASE_URL.indexOf("http") === 0 &&
    window.supabase &&
    typeof window.supabase.createClient === "function";

  let sb = null;
  if (temSupabase) {
    try {
      sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    } catch (e) {
      console.warn("Falha ao iniciar Supabase, usando modo local:", e);
      sb = null;
    }
  }
  const online = !!sb;

  /* ---- notificação de mudanças (para atualizar telas em tempo real) ---- */
  const listeners = [];
  function emit() {
    listeners.forEach(function (fn) {
      try { fn(); } catch (e) { console.error(e); }
    });
  }

  /* ---- utilitários de data ---- */
  function toISO(d) {
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  }

  /* =========================== MODO LOCAL =========================== */
  const LS_CARD = "cozinha_cardapio";
  const LS_PED = "cozinha_pedidos";
  const LS_FUNC = "cozinha_funcionarios";
  let bc = null;

  function lsGet(k) {
    try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; }
  }
  function lsSet(k, v) { localStorage.setItem(k, JSON.stringify(v)); }

  if (!online) {
    try {
      bc = new BroadcastChannel("cozinha_sync");
      bc.onmessage = emit;
    } catch (e) { /* navegador antigo */ }
    window.addEventListener("storage", emit);
  }
  function avisarLocal() { if (bc) { try { bc.postMessage("x"); } catch (e) {} } emit(); }

  function novoId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  /* =========================== API PÚBLICA =========================== */
  const DB = {
    mode: online ? "online" : "local",
    toISO: toISO,

    /* ---------- CARDÁPIO (misturas) ---------- */
    async getCardapio() {
      if (online) {
        const r = await sb.from("cardapio").select("*");
        if (r.error) { console.error(r.error); return []; }
        return r.data || [];
      }
      return lsGet(LS_CARD);
    },

    async setCardapio(dataISO, mistura, obs) {
      const registro = { data: dataISO, mistura: mistura || "", obs: obs || "" };
      if (online) {
        const r = await sb.from("cardapio").upsert(registro, { onConflict: "data" });
        if (r.error) { console.error(r.error); throw r.error; }
        return;
      }
      const arr = lsGet(LS_CARD);
      const i = arr.findIndex(function (x) { return x.data === dataISO; });
      if (i >= 0) arr[i] = registro; else arr.push(registro);
      lsSet(LS_CARD, arr);
      avisarLocal();
    },

    /* ---------- FUNCIONÁRIOS cadastrados ---------- */
    async getFuncionarios(setor) {
      if (online) {
        let q = sb.from("funcionarios").select("*").order("nome", { ascending: true });
        if (setor) q = q.eq("setor", setor);
        const r = await q;
        if (r.error) { console.error(r.error); return []; }
        return r.data || [];
      }
      let arr = lsGet(LS_FUNC);
      if (setor) arr = arr.filter(function (f) { return f.setor === setor; });
      arr.sort(function (a, b) { return String(a.nome).localeCompare(String(b.nome), "pt-BR"); });
      return arr;
    },

    // Cadastra um funcionário. Se já existir (mesmo nome+setor), devolve o existente.
    async addFuncionario(nome, setor) {
      nome = (nome || "").trim();
      setor = (setor || "").trim();
      if (online) {
        const busca = await sb
          .from("funcionarios")
          .select("*")
          .eq("setor", setor)
          .ilike("nome", nome)
          .limit(1);
        if (!busca.error && busca.data && busca.data.length) return busca.data[0];
        const ins = await sb.from("funcionarios").insert({ nome: nome, setor: setor }).select("*").limit(1);
        if (ins.error) throw ins.error;
        return ins.data && ins.data[0] ? ins.data[0] : { nome: nome, setor: setor };
      }
      const arr = lsGet(LS_FUNC);
      const i = arr.findIndex(function (f) {
        return f.setor === setor && String(f.nome).toLowerCase() === nome.toLowerCase();
      });
      if (i >= 0) return arr[i];
      const rec = { id: novoId(), nome: nome, setor: setor, created_at: new Date().toISOString() };
      arr.push(rec);
      lsSet(LS_FUNC, arr);
      avisarLocal();
      return rec;
    },

    /* ---------- PEDIDOS dos funcionários ---------- */
    async getPedidos(dataISO) {
      if (online) {
        let q = sb.from("pedidos").select("*").order("created_at", { ascending: true });
        if (dataISO) q = q.eq("data", dataISO);
        const r = await q;
        if (r.error) { console.error(r.error); return []; }
        return r.data || [];
      }
      let arr = lsGet(LS_PED);
      if (dataISO) arr = arr.filter(function (p) { return p.data === dataISO; });
      return arr;
    },

    // Salva o pedido. Se a mesma pessoa (nome+data) já pediu, atualiza.
    async savePedido(p) {
      const nome = (p.nome || "").trim();
      const setor = (p.setor || "").trim();
      const registro = { nome: nome, setor: setor, opcao: p.opcao, data: p.data };

      if (online) {
        const busca = await sb
          .from("pedidos")
          .select("id")
          .eq("data", p.data)
          .ilike("nome", nome)
          .limit(1);
        if (!busca.error && busca.data && busca.data.length) {
          const id = busca.data[0].id;
          const r = await sb.from("pedidos").update(registro).eq("id", id);
          if (r.error) throw r.error;
          return id;
        }
        const ins = await sb.from("pedidos").insert(registro).select("id").limit(1);
        if (ins.error) throw ins.error;
        return ins.data && ins.data[0] ? ins.data[0].id : null;
      }

      const arr = lsGet(LS_PED);
      const i = arr.findIndex(function (x) {
        return x.data === p.data && (x.nome || "").toLowerCase() === nome.toLowerCase();
      });
      let id;
      if (i >= 0) { id = arr[i].id; arr[i] = Object.assign({}, arr[i], registro); }
      else { id = novoId(); arr.push(Object.assign({ id: id, created_at: new Date().toISOString() }, registro)); }
      lsSet(LS_PED, arr);
      avisarLocal();
      return id;
    },

    async removePedido(id) {
      if (online) {
        const r = await sb.from("pedidos").delete().eq("id", id);
        if (r.error) throw r.error;
        return;
      }
      const arr = lsGet(LS_PED).filter(function (p) { return String(p.id) !== String(id); });
      lsSet(LS_PED, arr);
      avisarLocal();
    },

    /* ---------- tempo real ---------- */
    onChange(fn) {
      listeners.push(fn);
    }
  };

  /* realtime do Supabase */
  if (online) {
    sb.channel("realtime-almoco")
      .on("postgres_changes", { event: "*", schema: "public", table: "cardapio" }, emit)
      .on("postgres_changes", { event: "*", schema: "public", table: "funcionarios" }, emit)
      .on("postgres_changes", { event: "*", schema: "public", table: "pedidos" }, emit)
      .subscribe();
  }

  window.DB = DB;
})();
