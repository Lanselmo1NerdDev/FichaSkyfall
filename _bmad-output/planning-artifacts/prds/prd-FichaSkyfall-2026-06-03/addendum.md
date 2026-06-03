# Addendum — PRD: FichaSkyfall

> Conteúdo que suporta o PRD mas não pertence ao documento principal. Inclui contexto competitivo detalhado, decisões rejeitadas, e profundidade técnica para downstream (arquitetura, UX).

---

## Cenário Competitivo Detalhado

### D&D Beyond (Referência de UX)
- **Quickbuilder (Março 2026):** Novo fluxo visual-first, com artwork e UI bold. Foco em acessibilidade para novos jogadores. Guia de "spark of an idea" até personagem nível 1 completo. Mantém modo "Standard" para granularidade manual.
- **Plataforma:** Web + mobile app nativo. Modelo freemium (conteúdo pago). Bilhões de fichas criadas.
- **Lição para FichaSkyfall:** O visual-first e a dualidade quick/standard são padrões que o FichaSkyfall deve considerar. No MVP, um único fluxo wizard é suficiente — a dualidade é fast-follow.

### Pathbuilder 2e (Referência de Precisão)
- **Destaque:** Builder independente (não oficial) para Pathfinder 2e. Gold standard de precisão mecânica.
- **UX:** Funcional, não visual-first. Prioriza completude de regras sobre experiência.
- **Lição para FichaSkyfall:** A precisão é inegociável — fichas erradas destroem confiança. Investir pesado no motor de regras.

### Foundry VTT (Skyfall)
- **Módulo oficial:** Fichas automatizadas, drag & drop, Catarse/Melancolia integrados, Guildas.
- **Barreira:** $50 USD + setup técnico (auto-hospedagem ou cloud pago).
- **Público:** Mestres tech-savvy de mesas online.
- **Lição para FichaSkyfall:** O Foundry já provou que a automação funciona para Skyfall. O FichaSkyfall foca em quem NÃO pode ou NÃO quer usar Foundry.

### PDFs da CapyCat Games
- **Status quo:** Fichas estáticas em PDF editável. Sem guia, cálculos, ou validação.
- **Público:** Todos os jogadores que não usam Foundry.
- **Lição para FichaSkyfall:** A barra é baixa — qualquer automação já é uma melhoria significativa.

---

## Decisões Rejeitadas / Framings Descartados

### "Plataforma completa de RPG digital"
- **Rejeitado porque:** Escopo grande demais para equipe de 1 pessoa. FichaSkyfall é character builder + sheet manager, não VTT.

### "Agente de IA para regras" como feature do produto
- **Rejeitado porque:** Custo de API (tokens), risco de imprecisão (regras de nicho), complexidade de infra. A IA é ferramenta interna de dev para validar o motor de regras durante desenvolvimento.

### "Importação de fichas PDF" no MVP
- **Rejeitado porque:** OCR/parsing de PDFs preenchidos à mão ou em PDF editável é tecnicamente complexo e frágil. O wizard é rápido o suficiente para recriar (~5 min para veteranos).

### Autenticação via Discord OAuth no MVP
- **Adiado, não rejeitado:** A comunidade Skyfall vive no Discord. OAuth Discord é o fast-follow mais óbvio pós-MVP. Não é MVP porque adiciona complexidade de terceiros sem ser estritamente necessário para o fluxo core.

---

## Contexto Técnico para Downstream

### Schema de Dados (Diretrizes para Arquitetura)
- Cada tipo de entidade do livro (Legado, Classe, Trilha, Antecedente, Maldição, Magia, Equipamento) deve ser uma tabela no Supabase/PostgreSQL.
- Bônus e modificadores devem ser modelados como registros em tabelas de junção, não hardcoded.
- O motor de regras no frontend consome os dados via API do Supabase e executa cálculos client-side.
- Erratas da CapyCat = UPDATE no banco, sem redeploy.

### Padrão de Convite (Pesquisa de Mercado)
- Link de convite baseado em UUID token na tabela `invitations`.
- RLS policies para isolamento:
  - Mestre pode gerenciar convites da sua campanha.
  - Jogador convidado pode ver somente convites que apontam para seu email.
- Aceitação do convite cria entrada na tabela de membros da campanha.

### Stack Existente
- `supabaseClient.ts` — Configuração do cliente Supabase já existente.
- `Ficha.tsx` — Componente React inicial (a ser refatorado para o novo fluxo).
- React + TypeScript como frontend.
- PDF do livro de regras (50MB) disponível localmente para referência.

---

## Visão de Monetização Futura (Pós-MVP)
- **Cosméticos (temas visuais para fichas):** Cores, backgrounds, molduras. Não afeta funcionalidade.
- **Suporte da CapyCat:** Se a parceria se materializar, a CapyCat pode hospedar/patrocinar infraestrutura.
- **Doações:** Se aceito pela comunidade, um botão de doação pode complementar custos de infra.

---

## Notas sobre Skyfall RPG (2025-2026)
- **Edição Internacional:** CapyCat Games está levando Skyfall ao mercado internacional via Kickstarter (2025). Isso pode ampliar o público-alvo do FichaSkyfall se uma versão em inglês for considerada no futuro.
- **Cenário Opath:** Mundo de fantasia trágica pós-evento "A Queda". A melancolia é parte da identidade do jogo — o visual do FichaSkyfall pode refletir isso (paleta dark/atmospheric).
- **Compatibilidade 5e:** O sistema é baseado na 5ª Edição do D&D, o que significa que muitos padrões de modelagem de dados de builders de 5e podem ser adaptados (não copiados diretamente).
