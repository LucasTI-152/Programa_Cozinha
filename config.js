/* =====================================================================
   CONFIGURAÇÃO DO SISTEMA
   ---------------------------------------------------------------------
   Para funcionar ONLINE (sincronizando entre celulares/computadores),
   cole abaixo os dados do seu projeto Supabase.
   Passo a passo completo está no arquivo README.md

   Enquanto estiver em branco, o sistema roda em MODO LOCAL (só no
   navegador atual) — ótimo para testar antes de configurar.
   ===================================================================== */

window.APP_CONFIG = {
  // 1) Cole aqui a "Project URL" do Supabase (Settings > API)
  SUPABASE_URL: "https://tjhamntmcsdrcyhaqxfo.supabase.co",

  // 2) Cole aqui a chave "anon public" do Supabase (Settings > API)
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRqaGFtbnRtY3NkcmN5aGFxeGZvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM0NDU3MzMsImV4cCI6MjA5OTAyMTczM30.QNxHUpbkhTjU2NmmLzSh7wHFGs5MUGeNC0N5bf9rEjs",

  // Nome que aparece no topo das telas
  EMPRESA: "Bora Transportes",

  // Setores da empresa (em ordem alfabética — pode adicionar/remover à vontade)
  SETORES: [
    "Comercial",
    "Compras",
    "Controladoria",
    "Desenvolvimento",
    "Expedição",
    "Faturamento",
    "Financeiro",
    "Fiscal/Contábil",
    "Jurídico",
    "Monitoramento",
    "Qualidade",
    "Recepção",
    "Reversa",
    "RH/DP",
    "T.I",
    "Tráfego"
  ],

  // Dias da semana em que há almoço (0=Dom, 1=Seg ... 6=Sáb)
  // Só temos almoço de segunda a sexta.
  DIAS_SEMANA: [1, 2, 3, 4, 5]
};
