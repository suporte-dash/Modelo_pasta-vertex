# PROJECT_STATE — Modelo_pasta-vertex

> Fonte única de verdade do projeto. Atualizado por **Arquiteto** e **Construtor**.

**Último PROMPT:** `PROMPT-001` | **Último ADR:** `ADR-001`

---

## 📌 Onde parámos
- Estrutura completa do Projeto Modelo (Template Repository) em Astro + Tailwind CSS v4 criada e validada em 2026-11-25 (`npm.cmd run build` Exit Code 0).

## ⚙️ Estado atual
- Template pronto para clonagem em novos projetos de landing pages de negócios locais.
- Governança Dual (`AGENTS.md`, `GEMINI.md`, `.agents/rules/`) preservada integralmente.
- Componentes base implementados: `BaseLayout.astro`, `WhatsAppButton.astro`, `LeadWhatsAppForm.astro`, `src/config/site.ts`, `src/pages/index.astro`, `entrega-design/LEIA-ME.txt` e `public/images/`.

## 🎯 Próximos passos imediatos
- Ao iniciar um projeto de cliente a partir deste template, atualizar `src/config/site.ts`, receber os arquivos do designer em `entrega-design/` e converter imagens para WebP em `public/images/`.

---

## 🔒 Travas Ativas de Concorrência (Tabela Multi-Lock)

| Arquivo sob Edição | Seção / Componente | Agente | Tarefa Vinculada | Emitido em | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |

---

## 📋 Registro de ADRs

- **ADR-000 (2026-11-25):** Bootstrap inicial da estrutura dual de agentes e memória do projeto.
- **ADR-001 (2026-11-25):** Estruturação do Template Repository em Astro 5 + Tailwind CSS v4 (`@tailwindcss/vite`) com configuração centralizada tipada (`src/config/site.ts`), layout base semântico `pt-BR` com Open Graph e slots de Google Fonts (`src/layouts/BaseLayout.astro`), captura de leads via WhatsApp com suporte opcional a Formspree + honeypot (`src/components/LeadWhatsAppForm.astro`), botão WhatsApp flutuante/CTA com área mínima de toque 48x48px (`src/components/WhatsAppButton.astro`), pasta de entrega do designer (`entrega-design/LEIA-ME.txt`) e diretório de imagens WebP (`public/images/`).

