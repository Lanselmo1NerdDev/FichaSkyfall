---
title: "PRFAQ: FichaSkyfall"
status: "complete"
created: "2026-06-03"
updated: "2026-06-03"
stage: 5
inputs:
  - "Skyfall RPG.pdf (livro de regras completo do sistema)"
  - "FichaSkyfall/supabaseClient.ts (integração Supabase existente)"
  - "FichaSkyfall/Ficha.tsx (componente React existente)"
---

# FichaSkyfall: Crie sua Ficha de Personagem de Skyfall RPG em Minutos, Não em Horas

## Mestres criam campanhas, convidam jogadores, e todos — do veterano ao iniciante — passam por um wizard guiado que entrega uma ficha pronta, com todos os bônus calculados, para impressão ou mesa virtual.

**São Paulo, Junho 2026** — FichaSkyfall é uma plataforma web gratuita que transforma a criação de fichas do sistema Skyfall RPG em uma experiência guiada, passo a passo. Mestres de mesa criam campanhas e convidam seus jogadores com um simples link. Cada jogador, independente de sua experiência com RPG, é conduzido por um wizard que apresenta as opções do sistema na ordem correta, calcula automaticamente todos os bônus e modificadores, e ao final entrega uma ficha completa — pronta para imprimir ou usar em mesas virtuais.

Skyfall RPG é um dos sistemas de RPG mais originais do cenário brasileiro, mas sua riqueza de opções cobra um preço: criar um personagem exige navegar por dezenas de páginas de regras, entender como Legados, Maldições, Antecedentes e Classes interagem entre si, e calcular manualmente cada bônus e modificador. Para jogadores iniciantes, a experiência é intimidadora — muitos desistem antes da primeira sessão. Para mestres, cada novo jogador na mesa significa dedicar tempo explicando regras em vez de jogando. O PDF oficial da ficha existe, mas é estático: não guia, não calcula, não valida. O resultado? Fichas com erros, sessões que atrasam, e novos jogadores que nunca voltam.

Com o FichaSkyfall, a criação de personagem deixa de ser uma barreira e se torna parte da diversão. Em vez de folhear centenas de páginas, o jogador responde perguntas guiadas: escolhe seu Legado, sua Classe, distribui atributos — e a cada escolha, vê em tempo real como ela afeta sua ficha. Os bônus são calculados automaticamente. As opções inválidas são filtradas. E no final, o jogador tem em mãos uma ficha completa e correta, pronta para a aventura. Para o mestre, basta criar a campanha, enviar o link, e receber os jogadores prontos.

> *"O Skyfall RPG tem um mundo incrível e mecânicas únicas, mas a porta de entrada ainda é um PDF e boa vontade. O FichaSkyfall é o D&D Beyond que a comunidade brasileira de Skyfall merece — gratuito, acessível, e que respeita a complexidade do sistema sem jogar ela na cara do jogador iniciante."*
> — Lanse, Criador do FichaSkyfall

### Como Funciona

1. **O Mestre cria uma campanha** — define o nome, nível inicial, e quaisquer restrições de regras.
2. **Convida os jogadores** — compartilha um link de convite por WhatsApp, Discord, ou qualquer meio.
3. **O jogador acessa o wizard** — sem precisar instalar nada. Abre no navegador, celular ou computador.
4. **Passo a passo guiado** — o wizard conduz cada decisão na ordem correta:
   - **Legado** (com a opção de adicionar uma Maldição)
   - **Antecedente**
   - **Classe** (e, dependendo do nível, a escolha de uma **Trilha**)
   - **Atributos**
   - **Equipamento**
   - **Detalhes finais do personagem**
5. **Cálculos automáticos** — a cada escolha, todos os bônus, pontos de vida, defesas e perícias são recalculados na ficha em tempo real.
6. **Ficha pronta** — ao final, o jogador pode visualizar, exportar para PDF (impressão), ou manter na plataforma para uso digital durante a sessão. Após a criação, mestre e jogador podem editar a ficha livremente.

> *"Eu tentei montar minha ficha de Skyfall pelo PDF e desisti depois de 40 minutos. Com o FichaSkyfall, eu escolhi um Legado Elfo, classe Ocultista, e em 15 minutos minha ficha estava pronta com todos os bônus certinhos. Até entendi melhor as regras só de passar pelo wizard."*
> — Marina, jogadora iniciante de RPG

### Como Participar

O FichaSkyfall é gratuito e open-source. Para começar:

1. Acesse **fichaskyfall.com.br** (em breve)
2. Crie sua conta gratuitamente
3. Se você é mestre: crie uma campanha e convide seus jogadores
4. Se você é jogador: acesse o link de convite do seu mestre e crie sua ficha

O código-fonte está disponível no GitHub para contribuições da comunidade.

---

## Customer FAQ

### Q: Qual a diferença entre o FichaSkyfall e o módulo do Foundry VTT que já faz fichas automatizadas de Skyfall?

O Foundry VTT é uma ferramenta poderosa, mas exige a compra da licença ($50 USD), instalação técnica, e é voltado para mesas online. Mesmo com o Foundry, muitos jogadores relatam insegurança sobre a ficha gerada — não sabem se está tudo certo porque o processo não é transparente. O FichaSkyfall é gratuito, roda direto no navegador, e conduz o jogador passo a passo de forma que ele **entenda** cada escolha enquanto a faz. Se você já usa o Foundry e está satisfeito, ótimo. O FichaSkyfall é para quem não quer (ou não pode) passar por essa barreira.

### Q: E se as regras do Skyfall RPG forem atualizadas ou sair uma errata? A ficha vai ficar desatualizada?

A equipe de desenvolvimento acompanha ativamente todas as atualizações do sistema Skyfall RPG. Quando a CapyCat Games lançar erratas ou atualizações, o wizard será atualizado para refletir as mudanças. Como o projeto é open-source, a comunidade também pode contribuir identificando e corrigindo discrepâncias.

### Q: É realmente gratuito? E se amanhã virar pago ou colocar paywall em conteúdo?

O serviço de criação de fichas será **sempre gratuito**. O objetivo do projeto é atrair mais jogadores para a comunidade de Skyfall RPG, não gerar receita sobre uma funcionalidade básica. No futuro, poderão existir itens cosméticos opcionais (temas visuais para personalizar a aparência da ficha), mas a funcionalidade core — criar, editar, exportar fichas — permanecerá gratuita.

### Q: Se o site cair ou for descontinuado, o que acontece com minhas fichas?

Suas fichas podem ser exportadas a qualquer momento como PDF. Além disso, o código é open-source no GitHub — qualquer pessoa pode hospedar sua própria instância do FichaSkyfall. O plano de longo prazo é apresentar o projeto à CapyCat Games (criadora do Skyfall RPG) para garantir sustentabilidade com o apoio de uma empresa maior.

### Q: Funciona no celular? Porque eu jogo presencial e consulto tudo pelo celular na mesa.

Sim. O site é mobile-first — desenhado para funcionar bem no celular desde o primeiro dia. Sabemos que nem todos os jogadores têm computador, e que mesmo quem tem usa o celular na mesa presencial. A ficha digital é pensada para ser consultada durante a sessão de forma rápida e prática.

### Q: E se eu precisar fazer algo que o wizard não prevê? Tipo uma homebrew do mestre ou uma regra opcional?

O wizard gera a ficha seguindo as regras oficiais do livro. Mas após a criação, tanto o mestre quanto o jogador dono da ficha podem editar livremente qualquer campo — adicionando bônus customizados, alterando equipamentos, ou ajustando o que for necessário para a sua mesa. A liberdade de personalização vem depois do wizard, não durante.

### Q: Vocês têm autorização da editora (CapyCat Games) para usar o conteúdo das regras?

Ainda não temos autorização formal. O projeto nasce como uma iniciativa comunitária sem fins lucrativos, e o plano é apresentar um protótipo funcional à CapyCat Games para buscar apoio e validação oficial. Reconhecemos que este é um risco e estamos tratando a parceria com a editora como prioridade estratégica assim que o MVP estiver funcional.

### Q: Se eu já tenho uma ficha pronta no PDF, posso importar ela pro site ou vou ter que recriá-la do zero?

No lançamento, não será possível importar fichas existentes de PDFs. O wizard foi desenhado para ser rápido o suficiente para que recriar a ficha não seja um problema — se você já sabe as escolhas do seu personagem, o processo completo leva poucos minutos. Importação de fichas existentes pode entrar no roadmap futuro se houver demanda significativa da comunidade.

---

## Internal FAQ

### Q: Qual é o problema técnico mais difícil desse projeto?

A modelagem de dados das regras do Skyfall RPG. O sistema possui interações complexas entre Legados, Maldições, Antecedentes, Classes, Trilhas, multiclasse e magias — cada combinação gerando bônus que se somam, se substituem ou se condicionam. A equipe possui conhecimento profundo das regras e utilizará um agente de IA como revisor interno para validar cenários específicos. Dúvidas que persistirem serão levadas à comunidade de jogadores.

### Q: Qual o tamanho da equipe e o tempo realista até um MVP funcional?

Atualmente, a equipe é de **uma pessoa** trabalhando em regime parcial (noites e fins de semana). O MVP será construído de forma incremental, sem deadline rígido. A expectativa é de vários meses até um protótipo funcional. A prioridade é qualidade e fidelidade às regras, não velocidade. A busca por colaboradores é um objetivo paralelo.

### Q: Como a base de dados das regras vai ser estruturada?

Banco de dados estruturado (Supabase/PostgreSQL). Cada Legado, Classe, Trilha, Antecedente, Maldição e seus bônus serão modelados como registros no banco. Quando houver erratas ou atualizações da CapyCat, a correção será feita no banco de dados — não no código da aplicação. Isso permite atualizações rápidas sem redeploy.

### Q: Qual é a estratégia de adoção? Como os primeiros 100 jogadores vão descobrir o site?

A comunidade-alvo já existe e é acessível: o **Discord oficial do Skyfall RPG**, mantido pela CapyCat Games. Esse é o canal primário de divulgação. Quando o MVP estiver funcional, o projeto será apresentado diretamente nessa comunidade. Não há necessidade de marketing externo na fase inicial — a base de jogadores já está concentrada e engajada.

### Q: O que acontece se a CapyCat Games disser "não"?

O projeto seria encerrado. No entanto, o risco é mitigado pelo histórico da empresa: a CapyCat abraça contribuições da comunidade ativamente — grande parte do cenário do Skyfall RPG foi construído em conjunto com jogadores. A recomendação é não esperar o MVP completo para fazer contato — uma conversa informal no Discord com a equipe da CapyCat pode validar a receptividade antes de investir meses de trabalho.

### Q: O custo de infraestrutura cabe no bolso? Por quanto tempo?

O target inicial é **100 usuários com até 5 fichas cada** (500 fichas no total). Isso cabe confortavelmente no tier gratuito do Supabase (500MB de banco, 1GB de storage, 50.000 requests/mês). Custos iniciais de domínio e hospedagem do frontend serão absorvidos como investimento pessoal do fundador. O crescimento além disso dependerá da parceria com a CapyCat.

### Q: O que vocês estão dizendo "não" para poder fazer isso?

**Fora do MVP:** Homebrew/regras customizadas, importação de fichas existentes, personalização cosmética.
**Dentro do MVP:** Todas as regras oficiais do livro incluindo multiclasse, magias detalhadas, trilhas por nível, e o fluxo completo de criação + edição + exportação. A linha é clara: tudo que está no livro oficial entra; tudo que é customização de mesa fica para depois.

### Q: Se o projeto der certo e a CapyCat quiser absorver — vocês estão preparados para entregar?

Sim. O código será estruturado e documentado desde o início com a possibilidade de transferência em mente. A arquitetura será pensada para ser mantida por terceiros. Documentação técnica e de regras serão parte do processo de desenvolvimento, não um afterthought.

---

## The Verdict

### Avaliação Geral do Conceito

O FichaSkyfall passou pelo gauntlet do PRFAQ e emergiu como um conceito **sólido com riscos gerenciáveis**. A proposta de valor é clara e genuína: não existe nenhum builder web gratuito para Skyfall RPG, e a dor é real e sentida pela comunidade. O conceito não precisa inventar demanda — ela já existe.

### 🔩 Forjado em Aço

- **Proposta de valor:** Cristalina. "D&D Beyond para Skyfall RPG, de graça" é algo que qualquer jogador entende em 5 segundos.
- **Gap de mercado:** Verificado por pesquisa. Zero competidores diretos no espaço web para Skyfall RPG. O Foundry VTT é pago e técnico; PDFs são estáticos. O FichaSkyfall ocupa um espaço vazio.
- **Canal de adoção:** O Discord da CapyCat é um canal de distribuição gratuito, concentrado e engajado. Não precisa de marketing.
- **Modelo de negócio:** Coerente. Gratuito com cosméticos opcionais no futuro — não aliena a comunidade e cria um path de sustentabilidade.
- **Edição pós-wizard:** Decisão inteligente que resolve o problema de homebrew sem complicar o MVP.

### 🔥 Precisa de Mais Calor

- **Modelagem de dados das regras:** A maior incógnita técnica. O livro tem 400+ páginas de regras com interações complexas. A estrutura do banco precisa ser definida com cuidado antes de codar — um erro aqui se propaga por todo o sistema. Recomendação: investir tempo significativo no design do schema antes de escrever código de UI.
- **Escopo do MVP com multiclasse e magias:** Incluir multiclasse e magias detalhadas no MVP é a decisão correta para fidelidade ao sistema, mas aumenta significativamente a complexidade. Considere um MVP progressivo: primeiro o fluxo single-class sem magias, depois adicione camadas.
- **Documentação e transferibilidade:** A intenção de documentar desde o início é boa, mas precisa virar prática real. Com uma equipe de 1 pessoa em tempo parcial, a tentação de "documentar depois" é grande.

### ⚡ Rachaduras na Fundação

- **Dependência existencial da CapyCat:** Se a editora disser "não", o projeto morre. Esse é o maior risco e NÃO deve esperar o MVP completo para ser testado. Recomendação forte: **faça contato informal com a CapyCat o mais cedo possível** — antes de investir meses de desenvolvimento.
- **Bus factor de 1:** Uma pessoa, tempo parcial. Se o fundador perder motivação, ficar doente, ou mudar de prioridades, o projeto para. Não há mitigação fácil além de buscar colaboradores ativamente e manter o código acessível para contribuições.
- **Direitos de IP não resolvidos:** O projeto usa conteúdo proprietário (nomes de Legados, Classes, mecânicas) sem autorização formal. Mesmo sem fins lucrativos, isso é um risco legal real. A parceria com a CapyCat resolve, mas até lá é uma vulnerabilidade.

<!-- coaching-notes-stage-3

## Gaps Revealed by Customer Questions
- Foundry VTT é competidor indireto mas com barreira de entrada alta (pago + técnico).
  Mesmo assim, jogadores que usam Foundry relatam insegurança sobre fichas geradas.
- Importação de fichas existentes é friction point para veteranos — aceito como trade-off,
  não launch blocker. Wizard rápido o suficiente para recriar.
- Direitos autorais com CapyCat: risco aceito, mitigação via apresentação do protótipo.

## Trade-off Decisions
- Homebrew → fast-follow, não MVP
- Importação de PDFs → roadmap futuro se houver demanda
- Cosméticos pagos → visão de monetização futura que não conflita com gratuidade
- Edição pós-wizard → MVP. Resolve homebrew sem complexidade no wizard.

## Scope Signals
- Feature nova capturada: edição livre da ficha pós-wizard (mestre + jogador)
- Agente revisor de regras: descartado como feature, mantido como ferramenta interna de dev

-->

<!-- coaching-notes-stage-4

## Feasibility Risks
- Modelagem de dados das regras é o maior desafio técnico. Mitigação: agente revisor + comunidade.
- Multiclasse e magias no MVP aumentam escopo significativamente. Considerar MVP progressivo.

## Resource & Timeline
- Equipe: 1 pessoa, tempo parcial (noites/fins de semana)
- Timeline: meses, não semanas. Sem deadline rígido.
- Infraestrutura: tier gratuito do Supabase cobre 100 usuários × 5 fichas confortavelmente.

## Strategic Dependencies
- CapyCat Games: dependência existencial. Recomendação forte de contato antecipado.
- Comunidade Discord: canal primário de adoção, sem custo de aquisição.

## Unknowns Flagged
- Resposta oficial da CapyCat à proposta → mitigação: contato informal antes do MVP completo
- Complexidade real do schema de regras → mitigação: design de schema como primeira tarefa técnica
- Sustentabilidade com equipe de 1 → mitigação: código open-source para atrair colaboradores

## Technical Constraints
- Supabase/PostgreSQL como backend (decisão já tomada)
- React/TypeScript como frontend (código existente)
- Banco de dados estruturado para regras (erratas = update no banco, não no código)
- Transferibilidade: arquitetura e documentação pensadas para eventual handoff à CapyCat

-->

<!-- coaching-notes-stage-1

## Concept Type
community-tool — ferramenta comunitária/open-source para jogadores de RPG de mesa.
Não é um produto comercial com unit economics tradicionais. O valor é medido por adoção,
engajamento da comunidade Skyfall RPG, e redução de barreira de entrada para novos jogadores.

## Initial Assumptions Challenged
1. "Jogadores de Skyfall RPG" era genérico demais → refinado para dois personas distintos:
   Mestre de Mesa (GM) e Jogador (experiente + iniciante).
2. A ideia inicial focava apenas em "gerar fichas" → expandido para incluir gestão de campanhas
   e convites, o que transforma o escopo de "ferramenta de ficha" para "plataforma de onboarding
   de jogadores no sistema Skyfall".
3. O output "ficha automatizada" precisava de definição → confirmado dual-output (impressão + digital).

## Competitive Landscape (pesquisa realizada)
- **D&D Beyond** (D&D): Referência de UX — wizard guiado, cálculos automáticos, tier gratuito.
  Modelo freemium com conteúdo pago. Bilhões de fichas criadas.
- **Pathbuilder 2e** (Pathfinder): Gold standard de builders independentes. Profunda integração
  com regras, mobile + web. Referência de precisão mecânica.
- **Foundry VTT** (Skyfall): Existe um módulo oficial para Skyfall com fichas automatizadas,
  drag & drop, catarse/sombra. MAS exige compra do Foundry ($50 USD) + setup técnico.
  Barreira alta para iniciantes.
- **PDFs editáveis da CapyCat Games**: A editora disponibiliza fichas em PDF — mas são estáticas,
  sem guia, sem cálculos, sem validação. É o status quo que os jogadores usam hoje.
- **NENHUM builder web dedicado para Skyfall RPG existe atualmente.**

## Key Insight
O Skyfall RPG é um sistema brasileiro em crescimento ativo. Tem módulo no Foundry VTT (para
quem paga e sabe configurar) e PDFs estáticos (para quem aguenta preencher à mão). Não existe
absolutamente nenhuma ferramenta web gratuita, acessível, com wizard guiado para criação de
fichas — diferente de D&D e Pathfinder que têm múltiplas opções maduras. Isso é um gap real
e significativo no ecossistema.

## User Context
- Projeto já possui início de código: supabaseClient.ts (backend) e Ficha.tsx (React).
- Supabase como backend/database é uma decisão já tomada.
- O PDF com as regras completas do Skyfall RPG está disponível no projeto (50MB).

-->

<!-- coaching-notes-stage-2

## Press Release Refinements
- Headline aprovado de primeira ("em Minutos, Não em Horas") — ressonância imediata.
- Parágrafo de problema validado pelo usuário como reflexo fiel da realidade.
- Citação do líder mantém comparação explícita com D&D Beyond — risco calculado, mas
  representa exatamente o benchmark mental da comunidade.
- "Como Funciona" refinado para incluir Maldição opcional no passo de Legado e Trilha
  condicional (dependente do nível) no passo de Classe.

## Decisions Made
- Agente revisor de regras com IA: DESCARTADO como feature do produto. Será usado
  apenas como ferramenta interna de desenvolvimento para validar a precisão do wizard.
  Justificativa: custo de API, risco de imprecisão em regras, e complexidade de infra
  que atrasaria o MVP.
- Concept type confirmado como community-tool (gratuito, open-source).

## Technical Context Captured
- Supabase já configurado como backend.
- React (TSX) como frontend.
- Fluxo do wizard confirmado: Legado (+ Maldição opcional) → Antecedente → Classe
  (+ Trilha condicional por nível) → Atributos → Equipamento → Detalhes.
- Dual output: PDF para impressão + digital para mesa virtual.

-->
