# 🍽️ Sistema de Almoço dos Funcionários — Bora Transportes

Sistema com **duas telas interligadas** que se atualizam sozinhas em tempo real:

- **`cozinha.html`** — as cozinheiras cadastram as **misturas da semana** e acompanham os **pedidos ao vivo**.
- **`funcionarios.html`** — os funcionários entram por **"Novo funcionário"** (cadastram nome + setor na primeira vez) ou **"Funcionário existente"** (escolhem o setor → aparece a lista de nomes → selecionam o seu) e então escolhem a **mistura do dia** ou **ovo frito**.
- **`index.html`** — página inicial com o menu das duas telas.

O que uma tela faz, aparece **automaticamente** na outra.

> ⚠️ **Se você já tinha subido uma versão anterior:** rode o `schema.sql` de novo no
> Supabase (SQL Editor → cole tudo → RUN). Ele agora também cria a tabela de
> **funcionários** e é seguro rodar quantas vezes quiser.

---

## ✅ Testar agora (modo local, sem instalar nada)

Abra o `index.html` no navegador. Ele já funciona em **modo local** (os dados ficam só no
seu navegador). Ótimo para ver o visual e testar. Para funcionar **online e sincronizado
entre celulares e computadores diferentes**, siga os passos abaixo.

---

## 🌐 Colocar online (Supabase + GitHub + Vercel)

### Passo 1 — Criar o banco de dados grátis (Supabase)

1. Acesse **https://supabase.com** e crie uma conta (pode entrar com o Google).
2. Clique em **New Project**. Dê um nome (ex: `almoco`), crie uma senha e clique em **Create**.
3. Aguarde ~1 minuto até o projeto ficar pronto.
4. No menu lateral, abra **SQL Editor** → **New query**.
5. Abra o arquivo **`schema.sql`** deste projeto, **copie tudo** e cole ali.
6. Clique em **RUN**. Deve aparecer "Success". Pronto, o banco está criado. ✅

### Passo 2 — Pegar as chaves de conexão

1. No Supabase, vá em **Settings** (engrenagem) → **API**.
2. Copie o **Project URL** (algo como `https://xxxx.supabase.co`).
3. Copie a chave **anon public** (uma chave longa).
4. Abra o arquivo **`config.js`** deste projeto e cole nos campos:

   ```js
   SUPABASE_URL: "https://xxxx.supabase.co",
   SUPABASE_ANON_KEY: "cole-a-chave-anon-aqui",
   ```

   > A chave **anon public** pode ficar exposta — ela é feita para uso no navegador.
   > (Não use a chave `service_role`.)

5. Se quiser, edite também a lista de **SETORES** e os **DIAS_SEMANA** nesse mesmo arquivo.

### Passo 3 — Subir para o GitHub

**Opção A — pelo site (mais fácil, sem comandos):**
1. Acesse **https://github.com** e crie um repositório novo (**New repository**), ex: `almoco`.
2. Na tela do repositório, clique em **uploading an existing file**.
3. Arraste **todos os arquivos** desta pasta e clique em **Commit changes**.

**Opção B — pelo terminal (Git):**
```bash
git init
git add .
git commit -m "Sistema de almoço"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/almoco.git
git push -u origin main
```

### Passo 4 — Publicar na Vercel

1. Acesse **https://vercel.com** e entre com sua conta do GitHub.
2. Clique em **Add New… → Project** e escolha o repositório `almoco`.
3. Em **Framework Preset**, deixe **Other** (é um site estático, não precisa configurar mais nada).
4. Clique em **Deploy** e aguarde.
5. A Vercel vai te dar um link, ex: `https://almoco.vercel.app`.

### Passo 5 — Usar

Compartilhe os links com cada grupo:

- **Cozinha:** `https://SEU-PROJETO.vercel.app/cozinha.html`
- **Funcionários:** `https://SEU-PROJETO.vercel.app/funcionarios.html`

Pode gerar um **QR Code** do link dos funcionários e colar no refeitório. 📱

---

## 🔄 Como saber se está sincronizado

No topo de cada tela aparece um selo:

- 🟢 **Online · sincronizado** → tudo certo, atualiza entre aparelhos.
- 🟡 **Modo local** → ainda sem Supabase configurado (dados só neste navegador).

---

## 📁 Arquivos do projeto

| Arquivo | Para que serve |
|---|---|
| `index.html` | Página inicial (menu) |
| `cozinha.html` | Tela das cozinheiras |
| `funcionarios.html` | Tela dos funcionários |
| `styles.css` | Visual/estilo do sistema |
| `config.js` | **Onde você cola as chaves do Supabase e ajusta setores** |
| `db.js` | Motor que conversa com o banco (online ou local) |
| `schema.sql` | Script que cria as tabelas no Supabase |

---

## ❓ Dúvidas comuns

- **Preciso pagar algo?** Não. Supabase, GitHub e Vercel têm plano gratuito suficiente para isso.
- **Mudei o `config.js`, e agora?** Se subiu pelo GitHub, é só salvar o arquivo lá (ou refazer o upload) — a Vercel republica sozinha.
- **Quero apagar os pedidos do dia?** Na tela da Cozinha dá para remover pedido por pedido no ✕. Para limpar tudo, dá para apagar pela tabela `pedidos` no Supabase.
