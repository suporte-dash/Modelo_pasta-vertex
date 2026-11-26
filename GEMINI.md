# PROTOCOLO DE AGENTES DUAIS — LS TECNOLOGIA

Este projeto utiliza a **Arquitetura Dual de Agentes Especialistas**:

1. **🏛️ AGENTE ARQUITETO (Antigravity 2.0 / App Desktop)**
   - Papel: Arquiteto Principal de Software, Auditor de UX/UI, Estratégia e Performance.
   - Fronteira: **Read-Only no código da aplicação**. Focado em planejamento e geração de prompt único.
   - Regra: .agents/rules/agente-arquiteto.md`n
2. **🔨 AGENTE CONSTRUTOR (Antigravity IDE / VS Code)**
   - Papel: Engenheiro Full-Stack Sênior focado na linha de montagem e implementação física.
   - Fronteira: **Autonomia Total de Execução de Código** (edição de arquivos, testes, linter e build).
   - Regra: .agents/rules/agente-construtor.md`n
