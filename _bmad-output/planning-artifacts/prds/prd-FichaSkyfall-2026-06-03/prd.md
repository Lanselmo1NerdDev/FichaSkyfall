---
title: "PRD: FichaSkyfall"
status: updated-phase0
created: "2026-06-03"
updated: "2026-12-09"
inputs:
  - "prfaq-FichaSkyfall.md (PRFAQ completo — 5 stages)"
  - "prfaq-FichaSkyfall-distillate.md (Destilado para contexto downstream)"
  - "Skyfall RPG.pdf (Livro Básico 1.0, 514 páginas — verificado na Fase 0)"
  - "Ficha Skyfall 0.7.pdf (PDF oficial editável, 216 campos AcroForm)"
  - "skyfall-rules-spec.md (Contrato mecânico verificado)"
  - "architecture-FichaSkyfall.md (Arquitetura Local-First inspirada no Fichas de Nimb)"
---

# PRD: FichaSkyfall

## 0. Propósito do Documento

Este PRD define os requisitos do **FichaSkyfall** — uma plataforma web gratuita e open-source para criação de fichas de personagem do sistema Skyfall RPG. O documento serve como contrato entre o fundador/desenvolvedor (Lanselmo), futuros colaboradores open-source, e workflows downstream (UX, arquitetura, épicos/stories).

O PRD se baseia integralmente no [PRFAQ](../prfaq-FichaSkyfall.md) que passou por 5 stages de coaching e no [distillate](../prfaq-FichaSkyfall-distillate.md) otimizado para downstream. Termos de domínio usados neste documento seguem o **Glossário (§3)** rigorosamente — sinônimos são proibidos.

---

## 1. Visão

O Skyfall RPG é um dos sistemas de RPG de mesa mais originais do cenário brasileiro — com seu mundo de fantasia trágica (Opath), mecânicas únicas como Catarse e Melancolia, e um livro básico de 500+ páginas. Mas essa riqueza cobra um preço: criar um personagem exige navegar dezenas de páginas de regras, entender como Legados, Maldições, Antecedentes e Classes interagem entre si, e calcular manualmente cada bônus e modificador. Para jogadores iniciantes, a experiência é intimidadora. Para mestres, cada novo jogador significa tempo explicando regras em vez de jogando.

O FichaSkyfall transforma a criação de personagem de barreira em diversão. Um **Wizard** guiado conduz o jogador passo a passo — Legado, Antecedente, Classe, Atributos, Equipamento — mostrando em tempo real como cada escolha afeta a ficha. Bônus calculados automaticamente. Opções inválidas filtradas. No final, uma ficha completa e correta, pronta para imprimir ou usar na mesa virtual. Para o mestre, basta criar uma Campanha, enviar um link, e receber jogadores prontos.

Em uma frase: **FichaSkyfall é o D&D Beyond que a comunidade brasileira de Skyfall RPG merece — gratuito, acessível, e fiel às regras.**

---

## 2. Usuário-Alvo

### 2.1 Jobs To Be Done

- **JTBD-1 (Funcional):** Criar uma ficha de personagem de Skyfall RPG correta e completa sem precisar ler centenas de páginas de regras.
- **JTBD-2 (Funcional):** Gerenciar uma campanha com múltiplos jogadores, cada um com sua ficha, sem overhead logístico.
- **JTBD-3 (Emocional):** Sentir confiança de que minha ficha está certa — sem a ansiedade de ter esquecido um bônus ou errado um cálculo.
- **JTBD-4 (Social):** Onboarding de novos jogadores na mesa sem que o mestre precise dedicar 40 minutos explicando regras de criação.
- **JTBD-5 (Contextual):** Consultar minha ficha rapidamente no celular durante uma sessão presencial de RPG.

### 2.2 Não-Usuários (v1)

- Jogadores de outros sistemas de RPG (D&D, Pathfinder, etc.) — o FichaSkyfall é exclusivo para Skyfall RPG.
- Mestres buscando uma VTT completa (mapa, combate, rolagem) — o FichaSkyfall é um character builder, não uma mesa virtual.
- Jogadores que precisam de regras homebrew no momento da criação — edição livre pós-wizard cobre customizações, mas o wizard segue estritamente as regras oficiais.

### 2.3 Jornadas de Usuário Principais

**UJ-1. Rodrigo, o mestre, monta sua campanha e convida a mesa.**
- **Persona + contexto:** Rodrigo, mestre experiente de Skyfall, está organizando uma nova campanha para 4 jogadores, 2 deles iniciantes.
- **Estado de entrada:** Autenticado no FichaSkyfall via navegador desktop.
- **Caminho:**
  1. Clica em "Nova Campanha" no dashboard.
  2. Define nome ("A Queda de Arton"), nível inicial (3), e marca a restrição "sem Maldições" para simplificar para os iniciantes.
  3. O sistema gera um link de convite único.
  4. Rodrigo copia o link e cola no grupo de WhatsApp da mesa.
- **Clímax:** Rodrigo vê os jogadores aparecendo na lista da campanha à medida que criam suas fichas. Todas chegam prontas, sem erros.
- **Resolução:** No dia da sessão, Rodrigo abre a campanha e tem visão geral de todas as fichas. Zero tempo gasto com criação de personagem na mesa.
- **Edge case:** Se Rodrigo quiser mudar o nível inicial depois que um jogador já criou a ficha, o sistema avisa que fichas existentes precisarão ser ajustadas manualmente.

**UJ-2. Marina, jogadora iniciante, cria sua primeira ficha pelo celular.**
- **Persona + contexto:** Marina nunca jogou RPG de mesa. Recebeu o link de convite do mestre Rodrigo por WhatsApp.
- **Estado de entrada:** Não autenticada. Acessa o link no navegador do celular.
- **Caminho:**
  1. O link abre a página de convite da campanha. Marina vê o nome da campanha e um botão "Criar Conta e Entrar".
  2. Cria conta com email e senha. `[ASSUMPTION: autenticação via email/senha com Supabase Auth]`
  3. Automaticamente vinculada à campanha, o Wizard inicia.
  4. **Passo 1 — Legado:** Marina vê uma lista de Legados com descrições curtas. Escolhe "Elfo". A opção de Maldição está desabilitada (restrição do mestre). Bônus raciais aparecem na pré-visualização da ficha.
  5. **Passo 2 — Antecedente:** Escolhe "Artesão". Perícias e proficiências atualizadas em tempo real.
  6. **Passo 3 — Classe:** Escolhe "Ocultista". Como o nível é 3 (superior a 2), o wizard pede para escolher uma Trilha. `[ASSUMPTION: A escolha de Trilha ocorre obrigatoriamente no 2º nível de personagem, sendo modular e independente de classe base]`
  7. **Passo 4 — Atributos:** Distribui pontos com um sistema de point buy. Modificadores calculados automaticamente.
  8. **Passo 5 — Equipamento:** Equipamento inicial da classe + antecedente já pré-selecionado. Marina pode ajustar.
  9. **Passo 6 — Detalhes:** Nome do personagem, descrição, traços de personalidade.
  10. Clica em "Finalizar Ficha".
- **Clímax:** Marina vê sua ficha completa com todos os bônus calculados. "Eu entendi melhor as regras só de passar pelo wizard."
- **Resolução:** A ficha aparece na campanha do Rodrigo. Marina pode consultá-la no celular durante a sessão.
- **Edge case:** Se Marina fechar o navegador no meio do wizard, o progresso é salvo automaticamente. Ao retornar, ela continua de onde parou. `[ASSUMPTION: progresso do wizard é persistido automaticamente]`

**UJ-3. Caio, jogador veterano, recria sua ficha existente rapidamente.**
- **Persona + contexto:** Caio joga Skyfall há 2 anos. Tem uma ficha no PDF que quer migrar.
- **Estado de entrada:** Autenticado, vinculado à campanha.
- **Caminho:**
  1. Inicia o Wizard. Como já conhece todas as opções, avança rapidamente.
  2. Em cada passo, seleciona as mesmas escolhas da sua ficha PDF.
  3. No passo de Atributos, verifica que os bônus calculados pelo sistema batem com os da ficha manual.
  4. Finaliza em ~5 minutos.
- **Clímax:** A ficha digital bate exatamente com a do PDF, e Caio percebe que tinha calculado um bônus errado na versão manual.
- **Resolução:** Caio exporta para PDF para ter um backup impresso e usa a versão digital na mesa.

**UJ-4. Rodrigo edita a ficha de um jogador entre sessões.**
- **Persona + contexto:** Entre sessões, Rodrigo precisa adicionar um item mágico à ficha do Caio.
- **Estado de entrada:** Autenticado, no dashboard da campanha.
- **Caminho:**
  1. Abre a ficha do Caio na campanha.
  2. Entra no modo de edição.
  3. Adiciona o item mágico e um bônus customizado.
  4. Salva.
- **Clímax:** A ficha atualiza com os novos valores recalculados considerando o item.
- **Resolução:** Na próxima sessão, Caio vê o item já na sua ficha digital.

---

## 3. Glossário

> Termos de domínio usados neste PRD. Downstream deve usar estes termos exatamente.

- **Campanha** — Unidade organizacional criada por um Mestre. Contém configurações (nível inicial, restrições de regras) e agrupa Fichas de jogadores convidados. Um jogador pode participar de múltiplas Campanhas. Relação: 1 Mestre : N Jogadores : N Fichas.
- **Convite** — Mecanismo pelo qual um Mestre adiciona jogadores à sua Campanha. Materializado como um link único e compartilhável. Tem estado (ativo/expirado).
- **Ficha** — Registro completo de um personagem de Skyfall RPG. Contém Legado, Antecedente, Classe, Trilha, Atributos, Perícias, Equipamento, Magias e dados derivados (PV, Defesas, bônus calculados). Pertence a um Jogador dentro de uma Campanha. Editável pós-wizard.
- **Wizard** — Fluxo guiado e sequencial de criação de Ficha. Conduz o jogador por cada decisão na ordem correta, calcula bônus em tempo real, e filtra opções inválidas. Segue estritamente as regras oficiais do livro. Sequência: Legado → Antecedente → Classe → Atributos → Equipamento → Detalhes.
- **Legado** — A ancestralidade/raça do personagem no sistema Skyfall RPG (ex.: Elfo, Humano, Anão). Define bônus raciais, traços e habilidades especiais.
- **Maldição** — Característica opcional vinculada ao Legado. Adiciona bônus e penalidades específicas. Nem todo personagem tem uma Maldição.
- **Antecedente** — A história/background do personagem antes de se tornar aventureiro (ex.: Artesão, Nobre, Criminoso). Define proficiências adicionais.
- **Classe** — A profissão de combate/aventura do personagem (ex.: Guerreiro, Ocultista, Ladino). Define atributos primários, dados de vida, e habilidades por nível.
- **Trilha** — Especialização modular e independente de classe. Ao alcançar o 2º nível de personagem, o jogador deve obrigatoriamente escolher uma Trilha (ex: Mestre das Feras). Diferentes classes (ex: Combatente e Especialista) podem escolher a mesma Trilha, adaptando os bônus para o seu estilo de jogo.
- **Multiclasse** — Combinação de duas ou mais Classes num mesmo personagem. Segue regras específicas de pré-requisitos e progressão.
- **Atributos** — Os seis atributos base do personagem (Força, Destreza, Constituição, Inteligência, Sabedoria, Carisma). Geram modificadores usados em toda a ficha.
- **Motor de Regras** — Subsistema de backend que encapsula toda a lógica de cálculo de bônus, modificadores, pré-requisitos e validações. Opera sobre os dados estruturados no banco.
- **Mestre** — Usuário com role de organizador/narrador. Cria Campanhas, convida Jogadores, e pode editar qualquer Ficha da sua Campanha.
- **Jogador** — Usuário com role de participante. Cria e edita suas próprias Fichas dentro de Campanhas às quais foi convidado.
- **Catarse** — Mecânica de Skyfall RPG que permite feitos épicos em momentos cruciais. Representada na Ficha como recurso rastreável.
- **Melancolia** — Mecânica temática de Skyfall RPG ligada ao estado emocional do personagem. Pode gerar bônus ou desafios mecânicos.

---

## 4. Features

### 4.1 Autenticação e Gestão de Conta

**Descrição:** O sistema permite que usuários criem conta, façam login e gerenciem seu perfil. A autenticação é o ponto de entrada para todas as funcionalidades. `[ASSUMPTION: Supabase Auth com email/senha será o método primário. OAuth com Discord pode ser adicionado como fast-follow dado que a comunidade Skyfall vive no Discord, mas não é MVP.]`

**Requisitos Funcionais:**

#### FR-1: Cadastro de Usuário
Qualquer pessoa pode criar uma conta informando email e senha. Realiza UJ-2.

**Consequências (testáveis):**
- Conta é criada no Supabase Auth com email verificado.
- Usuário é redirecionado ao dashboard após cadastro.
- Email duplicado retorna erro amigável em português.

#### FR-2: Login
Usuário existente pode autenticar com email e senha.

**Consequências (testáveis):**
- Sessão JWT persistida no navegador.
- Sessão sobrevive a refresh da página.
- Credenciais inválidas retornam erro amigável sem revelar qual campo está errado.

#### FR-3: Logout
Usuário autenticado pode encerrar sua sessão.

**Consequências (testáveis):**
- Token JWT invalidado.
- Redirecionamento para a página inicial.

**Fora do Escopo:**
- Recuperação de senha (fast-follow). `[ASSUMPTION: Recuperação de senha não é MVP — base de 100 usuários inicial pode ser gerenciada manualmente se necessário]`
- OAuth com provedores externos.
- Perfil editável com avatar/bio.

---

### 4.2 Gestão de Campanhas

**Descrição:** O Mestre cria e gerencia Campanhas. Uma Campanha define o contexto no qual os jogadores criam suas Fichas — nível inicial, restrições de regras, e lista de jogadores. Realiza UJ-1.

**Requisitos Funcionais:**

#### FR-4: Criar Campanha
Mestre pode criar uma nova Campanha informando nome, nível inicial e restrições opcionais.

**Consequências (testáveis):**
- Campanha criada com status "ativa".
- Mestre é automaticamente owner da Campanha.
- Nome aceita até 100 caracteres.
- Nível inicial aceita valores de 1 a 12. `[ASSUMPTION: nível máximo no Skyfall RPG é 12]`

#### FR-5: Configurar Restrições da Campanha
Mestre pode ativar/desativar opções do Wizard para sua Campanha de forma granular por opção.

**Consequências (testáveis):**
- Por padrão, a campanha vem com todas as opções liberadas.
- Mestre pode escolher quais opções em específico (Legados, Classes ou Maldições específicas) quer permitir ou não permitir. `[ASSUMPTION: restrições são configuradas por opção individual e não apenas por categoria geral no MVP]`
- Restrições são aplicadas pelo Wizard durante a criação de Ficha.
- Restrições podem ser alteradas após a criação da Campanha. Fichas existentes não são afetadas retroativamente.

#### FR-6: Visualizar Dashboard da Campanha
Mestre pode ver uma visão geral de todas as Fichas da Campanha.

**Consequências (testáveis):**
- Lista de jogadores com status da ficha (em progresso / completa).
- Preview resumido de cada ficha (nome do personagem, Legado, Classe, nível).

#### FR-7: Editar Ficha de Jogador
Mestre pode editar qualquer Ficha da sua Campanha. Realiza UJ-4.

**Consequências (testáveis):**
- Mestre acessa o modo de edição de qualquer Ficha na sua Campanha.
- Alterações feitas pelo Mestre são visíveis para o jogador dono da Ficha.
- Histórico de quem fez a última edição é registrado. `[ASSUMPTION: log de edição simples — quem e quando, não diff completo]`

---

### 4.3 Sistema de Convite

**Descrição:** Mecanismo de onboarding de jogadores em Campanhas. O Mestre gera um link de Convite que pode ser compartilhado por qualquer canal (WhatsApp, Discord, etc.). O jogador acessa o link, cria conta (ou faz login), e é vinculado à Campanha. Realiza UJ-1, UJ-2.

**Requisitos Funcionais:**

#### FR-8: Gerar Link de Convite
Mestre pode gerar um link de Convite único para sua Campanha.

**Consequências (testáveis):**
- Link contém token UUID único.
- Link aponta para uma rota pública da aplicação (ex.: `/join/{token}`).
- Link pode ser regenerado (invalidando o anterior). `[ASSUMPTION: cada Campanha tem no máximo 1 link de convite ativo por vez]`

#### FR-9: Aceitar Convite
Jogador acessa o link de Convite e é vinculado à Campanha.

**Consequências (testáveis):**
- Se o jogador não tem conta, é direcionado para cadastro e, após criação, vinculado automaticamente à Campanha.
- Se o jogador já está autenticado, é vinculado imediatamente.
- Se o jogador já está na Campanha, é redirecionado ao Wizard/Ficha existente sem duplicação.
- Convite expirado ou inválido mostra mensagem de erro amigável.

---

### 4.4 Wizard de Criação de Ficha

**Descrição:** O coração do FichaSkyfall. Um fluxo guiado e sequencial que conduz o jogador pela criação completa de uma Ficha de personagem. Cada passo apresenta as opções disponíveis (filtradas pelas restrições da Campanha e pelas escolhas anteriores), calcula bônus em tempo real, e avança para o próximo passo. O Wizard segue estritamente a sequência: **Legado → Antecedente → Classe → Atributos → Equipamento → Detalhes**. Realiza UJ-2, UJ-3.

**Requisitos Funcionais:**

#### FR-10: Navegação Sequencial do Wizard
Jogador navega pelo Wizard em passos sequenciais, podendo avançar e retroceder.

**Consequências (testáveis):**
- Cada passo é acessível somente após o anterior estar completo.
- Voltar a um passo anterior preserva as escolhas já feitas.
- Alterar uma escolha em um passo anterior recalcula os passos subsequentes e notifica o jogador de impactos.
- Indicador visual de progresso mostra o passo atual e os restantes.

#### FR-11: Passo de Legado
Jogador escolhe o Legado do personagem e, opcionalmente, uma Maldição.

**Consequências (testáveis):**
- Lista de Legados disponíveis exibida com nome e descrição curta.
- Legados restritos pela Campanha são ocultados.
- Ao selecionar um Legado, bônus raciais são aplicados na pré-visualização da Ficha.
- Se Maldições estão habilitadas na Campanha, opção de adicionar Maldição aparece. Maldições incompatíveis com o Legado escolhido são filtradas.

#### FR-12: Passo de Antecedente
Jogador escolhe o Antecedente do personagem.

**Consequências (testáveis):**
- Lista de Antecedentes com nome e descrição curta.
- Ao selecionar, proficiências e perícias do Antecedente são aplicadas na pré-visualização.

#### FR-13: Passo de Classe (e Trilha)
Jogador escolhe a Classe e, se o nível da Campanha exigir, uma Trilha.

**Consequências (testáveis):**
- Lista de Classes disponíveis (filtrada por restrições da Campanha).
- Ao selecionar Classe, habilidades de classe até o nível da Campanha são aplicadas.
- Ao alcançar o 2º nível de personagem, o wizard apresenta as Trilhas disponíveis para seleção e exige a escolha (independentemente de multiclasse).
- Para Multiclasse: jogador pode adicionar uma segunda (ou mais) Classe, desde que atenda aos pré-requisitos. `[ASSUMPTION: multiclasse é disponível no wizard se o nível da campanha for ≥2 e o personagem atender aos pré-requisitos de atributo]`
- Dados de vida, proficiências e recursos de classe atualizados em tempo real.

#### FR-14: Passo de Atributos
Jogador distribui valores nos 6 Atributos base.

**Consequências (testáveis):**
- Sistema de distribuição de pontos (point buy). `[ASSUMPTION: point buy como método padrão — método de rolagem pode ser fast-follow]`
- Modificadores calculados automaticamente a partir dos valores finais (incluindo bônus de Legado).
- Validação impede distribuição inválida (pontos insuficientes ou excedentes).

#### FR-15: Passo de Equipamento
Jogador seleciona equipamento inicial.

**Consequências (testáveis):**
- Equipamento padrão da Classe e Antecedente pré-selecionado.
- Jogador pode trocar itens dentro das opções disponíveis para sua combinação.
- Peso total e capacidade de carga calculados automaticamente. `[ASSUMPTION: sistema de peso/carga faz parte do MVP se as regras oficiais o incluírem]`

#### FR-16: Passo de Detalhes
Jogador preenche informações de roleplay do personagem.

**Consequências (testáveis):**
- Campos: nome do personagem (obrigatório), descrição física, traços de personalidade, ideais, laços, defeitos.
- Campos de roleplay são texto livre, sem validação mecânica.

#### FR-17: Seleção de Magias
Jogador seleciona magias disponíveis para sua Classe e nível. `[ASSUMPTION: seleção de magias é integrada ao passo de Classe ou como passo adicional após Classe, dependendo da complexidade da implementação]`

**Consequências (testáveis):**
- Lista de magias filtrada por Classe, nível, e Trilha (se aplicável).
- Número de magias conhecidas/preparadas validado contra as regras da Classe.
- Descrição da magia acessível sem sair do wizard.

#### FR-18: Persistência de Progresso
Progresso do Wizard é salvo automaticamente.

**Consequências (testáveis):**
- Fechar o navegador e retornar preserva todas as escolhas feitas até o momento.
- Ficha em progresso aparece no dashboard do jogador com indicação de "em andamento".
- Mestre vê fichas em progresso na sua Campanha.

#### FR-19: Finalização da Ficha
Jogador finaliza a criação e a Ficha é marcada como completa.

**Consequências (testáveis):**
- Botão "Finalizar Ficha" disponível somente quando todos os passos obrigatórios estão completos.
- Ao finalizar, uma validação final verifica consistência de todos os bônus e regras.
- Ficha muda de status "em progresso" para "completa".

---

### 4.5 Motor de Regras e Cálculos

**Descrição:** Subsistema que encapsula toda a lógica do sistema Skyfall RPG — cálculos de bônus, modificadores, pré-requisitos, validações de Multiclasse, interações entre Legados/Maldições/Classes/Trilhas. Opera sobre dados estruturados no banco (Supabase/PostgreSQL). Quando a CapyCat lançar erratas, a correção é feita nos dados do banco — não no código da aplicação.

**Requisitos Funcionais:**

#### FR-20: Cálculos Automáticos em Tempo Real
A cada escolha no Wizard ou edição na Ficha, todos os valores derivados são recalculados.

**Consequências (testáveis):**
- Pontos de Vida calculados corretamente (dado de vida da classe + modificador de Constituição × nível).
- Bônus de ataque calculados (proficiência + modificador de atributo).
- Classe de Armadura calculada (base + modificadores de equipamento/habilidades).
- Perícias calculadas (bônus de proficiência + modificador de atributo).
- Defesas, iniciativa e outros derivados calculados conforme regras oficiais.

#### FR-21: Validação de Pré-requisitos
O sistema impede escolhas que violem as regras do livro.

**Consequências (testáveis):**
- Multiclasse bloqueada se pré-requisitos de atributo não forem atendidos.
- Maldições incompatíveis com Legado são filtradas.
- Trilhas são oferecidas somente no nível correto.

#### FR-22: Dados de Regras no Banco
Todas as opções do livro (Legados, Classes, Antecedentes, Trilhas, Maldições, Magias, Equipamentos) são registros no banco de dados.

**Consequências (testáveis):**
- Adicionar um novo Legado (errata) é uma operação de INSERT no banco, sem alteração de código.
- Corrigir um bônus é um UPDATE no banco.
- Nenhuma regra está hardcoded no frontend — toda lógica lê do banco.

---

### 4.6 Ficha Digital Interativa

**Descrição:** Visualização completa da Ficha de personagem, otimizada para consulta durante sessões de RPG presencial (celular) e online (desktop). Após a criação via Wizard, tanto o Jogador dono quanto o Mestre da Campanha podem editar qualquer campo livremente — incluindo bônus customizados, equipamentos não oficiais, e qualquer ajuste necessário para a mesa. Realiza UJ-3, UJ-4, UJ-5 (JTBD-5).

**Requisitos Funcionais:**

#### FR-23: Visualização Completa da Ficha
Jogador e Mestre podem visualizar a Ficha completa do personagem.

**Consequências (testáveis):**
- Todas as seções da ficha oficial são representadas: atributos, perícias, PV, defesas, habilidades de classe, magias, equipamento, detalhes de roleplay.
- Layout responsivo: usável em telas de celular (320px+) e desktop.
- Informações mais consultadas durante sessão (PV, CA, bônus de ataque, magias) têm destaque visual.

#### FR-24: Edição Livre Pós-Wizard
Dono da Ficha e Mestre da Campanha podem editar qualquer campo após a criação.

**Consequências (testáveis):**
- Todos os campos da ficha são editáveis (incluindo campos que foram definidos pelo Wizard).
- Edições manuais podem sobrescrever valores calculados (ex.: bônus customizado do mestre).
- Recálculos automáticos continuam funcionando após edições manuais, exceto para campos explicitamente sobrescritos.

#### FR-25: Rastreamento de Recursos de Sessão
Jogador pode marcar/desmarcar uso de recursos durante a sessão.

**Consequências (testáveis):**
- Checkboxes para slots de magia usados.
- Tracker de PV atual vs. máximo.
- Tracker de usos de Catarse. `[ASSUMPTION: Catarse tem usos limitados por descanso]`
- Tracker de itens consumíveis.

---

### 4.7 Exportação para PDF

**Descrição:** O jogador pode gerar uma versão em PDF da sua Ficha, otimizada para impressão. O layout do PDF segue a estrutura da ficha oficial do Skyfall RPG o máximo possível, facilitando reconhecimento por jogadores acostumados com a ficha em papel. Realiza UJ-3.

**Requisitos Funcionais:**

#### FR-26: Gerar PDF da Ficha
Jogador pode exportar sua Ficha completa como PDF.

**Consequências (testáveis):**
- PDF gerado no navegador (sem necessidade de backend adicional).
- Layout otimizado para impressão em A4.
- Todos os campos da ficha incluídos no PDF.
- Nome do arquivo segue padrão: `{nome-personagem}-{classe}-nv{nível}.pdf`.

**Fora do Escopo:**
- Customização visual do PDF (temas, cores) — fast-follow (cosméticos).
- Importação de PDF existente para o sistema.

---

## 5. Não-Objetivos (Explícitos)

- **Não é uma VTT (Virtual Tabletop).** O FichaSkyfall não terá mapas, combate tático, rolagem de dados compartilhada, ou funcionalidades de mesa virtual. É um character builder + sheet manager.
- **Não é uma plataforma de conteúdo.** Não haverá wiki de regras, tutoriais interativos, ou reprodução do conteúdo do livro além do necessário para as fichas.
- **Não é multi-sistema.** Exclusivamente Skyfall RPG. Sem arquitetura genérica para suportar outros sistemas de RPG.
- **Não é um marketplace.** Sem venda de conteúdo, aventuras, ou suplementos.
- **Não substitui o livro.** O Wizard guia, mas não ensina todas as regras. Jogadores ainda precisam do livro para jogar sessões completas.

---

## 6. Escopo do MVP

### 6.1 Dentro do Escopo (Atualizado na Fase 0)

- **Core Local-First (sem login obrigatório):** criação, edição, subida de nível, rolador de dados, enciclopédia e exportação PDF funcionam offline/no navegador via armazenamento local.
- **Autenticação opcional & Nuvem (Supabase Auth + RLS):** login com email/senha para salvar fichas na nuvem e participar de Campanhas.
- **Criação de Campanhas** pelo Mestre com configurações (nível inicial 1–12, restrições granulares por Legado/Maldição/Classe/Trilha) e convite de jogadores via link compartilhável (`/join/{token}`).
- **Wizard completo de criação de Ficha** seguindo o Livro 1.0: Legado + Herança (+ Talento) + Maldição opcional → Antecedente → Classe (Combatente, Especialista ou Ocultista) + Trilha no nv. 2 → Atributos (Fixos, Convencional 4d6 ou Em Ordem) → Equipamento/Volume → Detalhes.
- **Assistente de Subida de Nível (Level-Up Wizard):** progressão nível a nível até o 12, com Trilha (nv. 2), Trilha Avançada/Multitrilha (nv. 7), Talentos Adquiridos (nv. 4/6/8/10/12), novas Camadas/Magias e **Multiclasse** (a partir do nv. 3, conforme p. 153).
- **Motor de Regras puro em TypeScript (`src/engine` + `src/data`):** cálculos determinísticos em tempo real de 6 Proteções, RD de Armadura/Escudo, penalidade arcana de armadura, 16 Perícias + Aptidões (com regra de acúmulo p. 111 → Expert/Imunidade), PV, PE, Dados de Vida, Limite de Volume, Limite de Fragmentação Arcana e Ataques.
- **Ficha digital interativa (mobile-first):** visualização completa, edição livre pós-wizard com preservação de overrides manuais, trackers de sessão (PV/Temp, PE/Temp, Dados de Vida, Catarse 0–5, Pontos de Sombra 0–5 com alerta de cura mágica, Testes de Morte, Descanso Curto/Longo).
- **Rolador de dados integrado na ficha:** 1d20 (com troca de atributo em perícias), Vantagem/Desvantagem, Crítico, `Ampliar X+` e intervenção de Dado de Catarse (`1d6`).
- **Enciclopédia / Catálogo consultável:** busca e filtros sobre todos os Legados, Maldições, Antecedentes, Classes, Trilhas, Deusas/Bênçãos, Magias (90) e Equipamentos do Livro Básico 1.0.
- **Exportação para PDF oficial (`pdf-lib`):** preenchimento direto do template oficial 1.0 (`Ficha Skyfall RPG - Versão editável.pdf`, 8 páginas — 16 perícias + 3 aptidões, 24 itens + Volume/Fragmentos Arcanos, 27 habilidades, 27 magias) com remoção opcional de páginas vazias e overflow automático.
- **Persistência automática** de progresso no Wizard e proteção contra corrupção no sync com a nuvem.

### 6.2 Fora do Escopo para MVP

- **Geração de Ficha Aleatória em 1 clique** — Candidato natural para v2 (reaproveita o mesmo motor).
- **Exportação para Foundry VTT (JSON)** — Candidato para v2.
- **Homebrew / regras customizadas no Wizard** — Edição livre pós-wizard cobre customizações na v1; runtime supplements no `DataRegistry` preparam a v2.
- **Importação de fichas existentes de PDF** — Complexidade técnica (OCR/parsing) não justifica para v1.
- **Cosméticos pagos (temas visuais)** — Visão de monetização futura, não MVP.
- **OAuth com Discord / Google** — Fast-follow natural dado que a comunidade vive no Discord.
- **Recuperação de senha** — Fast-follow.
- **Agente de IA para regras** — Descartado como feature do produto; mantido apenas como ferramenta interna de dev.
- **Mesas virtuais em tempo real (VTT / mapas / Socket.IO)** — Não-objetivo explícito.

---

## 7. Métricas de Sucesso

> Para um community-tool gratuito com equipe de 1 pessoa, métricas são diretivas de saúde, não targets de negócio.

**Primárias**
- **SM-1**: **Taxa de Conclusão do Wizard** — % de jogadores que iniciam o Wizard e finalizam a Ficha. Target: ≥ 70%. Valida FR-10 a FR-19.
- **SM-2**: **Fichas Criadas por Campanha** — Número médio de fichas por Campanha. Target: ≥ 3 (indicando que mesas reais estão usando). Valida FR-4, FR-8, FR-9.

**Secundárias**
- **SM-3**: **Retenção de 7 dias** — % de usuários que retornam à plataforma em 7 dias após criar a primeira ficha. Target: ≥ 30%. Valida FR-23, FR-25.
- **SM-4**: **Uso em sessão** — % de fichas acessadas (view) durante horários típicos de sessão (sexta/sábado noite). Target: qualquer sinal positivo é sucesso. Valida FR-23 (JTBD-5).

**Contra-métricas (não otimizar)**
- **SM-C1**: **Tempo no Wizard** — Não deve ser minimizado a ponto de sacrificar a experiência educativa. Contrabalança SM-1. O Wizard deve guiar e ensinar, não apenas apressar.
- **SM-C2**: **Fichas por Usuário** — Não deve ser inflado. Um jogador com 10 fichas e nenhuma Campanha indica uso como brinquedo, não como ferramenta de mesa real. Contrabalança SM-2.

---

## 8. Requisitos Não-Funcionais Transversais

### 8.1 Performance
- Wizard deve responder a cada seleção em < 200ms (recálculos em tempo real).
- Ficha digital deve carregar em < 2s em conexão 3G.
- Exportação de PDF deve completar em < 5s.

### 8.2 Responsividade e Acessibilidade
- Mobile-first: todos os layouts priorizados para telas de 320px-428px.
- Usável em desktop sem degradação.
- Contraste de cores seguindo WCAG 2.1 nível AA.
- Toda a interface em português (pt-BR).

### 8.3 Segurança e Permissões
- Row Level Security (RLS) no Supabase para isolamento de dados:
  - Jogador acessa somente suas próprias Fichas e Campanhas das quais participa.
  - Mestre acessa todas as Fichas da sua Campanha.
- Tokens JWT com expiração adequada.
- Nenhum dado sensível além de email armazenado.

### 8.4 Transferibilidade e Manutenibilidade
- Código estruturado e documentado para eventual handoff à CapyCat Games.
- Arquitetura modular: motor de regras separado da UI.
- Documentação técnica como parte do processo de desenvolvimento (não afterthought).
- Open-source (GitHub) desde o primeiro commit.

### 8.5 Escalabilidade Inicial
- Target: 100 usuários, até 5 fichas cada (500 fichas total).
- Deve caber no tier gratuito do Supabase (500MB banco, 1GB storage, 50.000 req/mês).
- Crescimento além disso depende de parceria com CapyCat.

---

## 9. Plataforma (Atualizado na Fase 0)

- **Web (SPA React 19 + TypeScript strict + Vite 6 + Tailwind CSS v4 + shadcn/ui)** — Local-first, funcional offline no navegador (`Zustand` + `localStorage`).
- **Motor de Regras & Catálogos:** TypeScript puro (`src/engine/` + `src/data/` + `DataRegistry`), testado com Vitest — erratas e novos conteúdos são versionados no Git sem custo de leitura no banco.
- **Mobile-first** — design responsivo prioriza celular (320px+) com identidade visual definida em `DESIGN.md`.
- **Backend (opcional para core, obrigatório para nuvem/campanhas):** Supabase (Auth + PostgreSQL + RLS).
- **Hospedagem frontend:** Vercel ou Cloudflare Pages (tier gratuito).
- **PDF:** Geração client-side com `pdf-lib` preenchendo o template oficial 1.0 (`Ficha Skyfall RPG - Versão editável.pdf`) + páginas extras de overflow.

---

## 10. Riscos e Mitigações

| # | Risco | Severidade | Mitigação |
|---|-------|------------|-----------|
| R-1 | CapyCat Games rejeitar o projeto → encerramento | **CRÍTICO** | Contato informal no Discord da CapyCat **antes do MVP completo**. Histórico da empresa de abraçar contribuições da comunidade. |
| R-2 | Direitos de IP sem autorização formal | ALTO | Apresentar protótipo funcional à CapyCat para validação oficial. Não publicar conteúdo do livro além do estritamente necessário para fichas. |
| R-3 | Bus factor de 1 (desenvolvedor solo, tempo parcial) | ALTO | Código open-source desde o início. Documentação acessível. Busca ativa por colaboradores via Discord da CapyCat e comunidades dev brasileiras. |
| R-4 | Modelagem de dados das regras incorreta ou incompleta | MÉDIO | Design do schema como primeira tarefa técnica. Agente de IA como revisor interno. Validação com a comunidade de jogadores. |
| R-5 | Multiclasse + magias expandem escopo do MVP | MÉDIO | Considerar implementação progressiva: single-class funcional primeiro, depois multiclasse, depois magias. |
| R-6 | Supabase free tier insuficiente para crescimento | BAIXO | Target inicial (100 usuários) cabe no free tier. Crescimento depende de parceria CapyCat que traria recursos. |

---

## 11. Perguntas Abertas (Resolvidas na Fase 0 via `Skyfall RPG.pdf`)

1. **Nível máximo no Skyfall RPG** — **Resolvido:** Nível 12 (Proficiência: nv.1–4 `+2`, nv.5–8 `+3`, nv.9–12 `+4`).
2. **Método de distribuição de atributos** — **Resolvido (p. 153–154):** Três métodos oficiais (não há *point buy*): **Fixos** (`+3, +2, +1, +1, 0, -1` + `+1` em um atributo, máx. `+3`), **Convencional** (`4d6kh3` convertido pela tabela, soma mín. `+6`) e **Em Ordem** (mesma rolagem em ordem, soma mín. `+4`, com 1 permuta). Todos os 3 serão suportados no Wizard.
3. **Contato com CapyCat** — **Em aberto (ação do fundador):** Recomendação mantida de iniciar contato informal antes do lançamento público completo.
4. **Estrutura detalhada de magias** — **Resolvido (p. 147–150, 260–303):** 90 magias organizadas em **4 Camadas** (`Truques`, `Superficial`, `Rasa`, `Profunda`) e **3 Tipos** (`Ofensivo`, `Controle`, `Utilitário`). Ocultistas escolhem 1 de **3 Tradições** (Foco, Inata, Invocação) que define quantidade conhecida e regras de conjuração.
5. **Catarse, Melancolia e Pontos de Sombra** — **Resolvido (p. 21–24):** **Catarse** varia de `0` a `5` (gasta 1 para rolar `1d6` em testes/dano ou ganhar PE temp); **Melancolia** e **Evento Marcante** geram até 1 Catarse/cena cada; **Pontos de Sombra** são 5 marcadores irreversíveis (`3` gastos = metade da cura mágica; `5` = zero cura mágica).
6. **Equipamento, Volume e Economia** — **Resolvido (p. 219–229):** Kit inicial de Classe + Antecedente + rolagem de Trocados (`T$`, com `1 P$ = 10 T$` e `1 K$ = 1000 T$`), podendo comprar/vender antes da aventura. Carga usa **Limite de Volume** por `FOR` (Tabela 3-1). Armaduras/Escudos dão **Redução de Dano (RD)** e aumentam custo de PE de magias em `+RD`.
7. **Trilhas e Multiclasse** — **Resolvido (p. 153, 156):** Trilha escolhida no 2º nível da classe inicial; no 7º nível ganha Trilha Avançada ou 2ª Trilha (Multitrilha). Multiclasse liberada a partir do 3º nível de personagem (sem pré-requisito de atributo), com Benefício de 1º Nível e Talento Expandido no 2º nível da nova classe.
8. **Template oficial do PDF 1.0** — **Resolvido na Fase 0:** `Ficha Skyfall RPG - Versão editável.pdf` (8 páginas, 1.576 campos) corresponde 100% ao Livro 1.0 (16 perícias + 3 aptidões, Volume, Fragmentos Arcanos, 24 itens, 27 habilidades e 27 magias). Mapeamento completo em `skyfall-rules-spec.md` §5.

---

## 12. Índice de Suposições

> Cada `[ASSUMPTION]` do documento, indexada para confirmação explícita.

| # | Seção | Suposição |
|---|-------|-----------|
| A-1 | §4.1, UJ-2 | Autenticação via email/senha com Supabase Auth como método primário. |
| A-2 | §4.1 | OAuth com Discord não é MVP (fast-follow). |
| A-3 | §4.1 | Recuperação de senha não é MVP. |
| A-4 | §4.2 | Nível máximo da campanha é 12. |
| A-5 | §4.2 | O mestre pode escolher quais opções em específico de Legados, Classes e Maldições quer permitir ou não (tudo liberado por padrão). |
| A-6 | §4.3 | Cada Campanha tem no máximo 1 link de convite ativo por vez. |
| A-7 | §4.4, UJ-2 | Escolha da Trilha é obrigatória a partir do nível 2 de personagem, sendo modular e independente de classe. |
| A-8 | §4.4 | Multiclasse disponível se nível ≥ 2 e pré-requisitos de atributo atendidos. |
| A-9 | §4.4 | Point buy como método único de distribuição de atributos no MVP. |
| A-10 | §4.4 | Seleção de magias integrada ao fluxo do Wizard. |
| A-11 | §4.4 | Progresso do Wizard é persistido automaticamente (auto-save). |
| A-12 | §4.5 | Sistema de peso/carga incluído se as regras oficiais o incluírem. |
| A-13 | §4.6 | Catarse tem usos limitados por descanso (recurso trackável). |
| A-14 | §4.2 | Log de edição simples (quem/quando), não diff completo. |
| A-15 | §9 | Vercel como hosting do frontend (alternativas equivalentes aceitas). |
