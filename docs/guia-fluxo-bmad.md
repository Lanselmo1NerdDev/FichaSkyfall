# Guia de Fluxo de Trabalho: BMAD-Method

Este documento detalha o passo a passo de como utilizar as *skills* e os agentes do método BMAD para iniciar e conduzir o desenvolvimento do projeto.

---

## 1. Contexto Inicial (Projetos Existentes / Brownfield)
Sempre que for iniciar os trabalhos em um projeto que já possui código, o primeiro passo é gerar o arquivo de contexto para que as IAs compreendam a base do projeto.

- **Agente/Skill:** `bmad-generate-project-context`
- **Objetivo:** Fazer a varredura e análise de toda a base de código existente para gerar o arquivo `project-context.md`. Este arquivo servirá como o "cérebro" de contexto para qualquer outro agente que for trabalhar no projeto.
- *(Opcional)* Utilize a skill `bmad-document-project` caso precise de documentação mais focada na leitura por humanos.

---

## 2. Sequência Padrão de Execução (O Fluxo BMAD)

O método BMAD organiza o ciclo de vida do desenvolvimento em Fases (*Phases*). Ao construir uma funcionalidade grande ou estruturar o projeto, siga a sequência abaixo:

### 🔹 Fase 1: Análise (Ideação)
Nesta fase, a ideia principal é destilada.
- **Skill:** `bmad-product-brief`
- **O que faz:** Coloca a sua ideia no papel criando um escopo resumido do que precisa ser feito.
- *(Alternativa)* Se for uma ideia muito inovadora ou incerta, você pode usar o `bmad-prfaq` para testar e validar conceitos por meio do processo "Working Backwards".

### 🔹 Fase 2: Planejamento (Requisitos)
Com o *Brief* aprovado, avançamos para as definições do produto.
- **Skill:** `bmad-prd` (Product Requirements Document)
  - **O que faz:** Transforma o Brief em um documento detalhado de requisitos.
- **Skill:** `bmad-ux`
  - **O que faz:** Planeja os padrões de UX e interface gráfica. Essencial para projetos com telas ou aplicações frontend.

### 🔹 Fase 3: Solução (Arquitetura e Tarefas)
Hora das definições técnicas baseadas nos requisitos.
- **Skill:** `bmad-create-architecture`
  - **O que faz:** O agente arquiteto define as decisões técnicas, tecnologias a serem usadas, infraestrutura e fluxos do sistema.
- **Skill:** `bmad-create-epics-and-stories`
  - **O que faz:** Quebra toda a arquitetura desenvolvida em Épicos e Histórias de Usuário (*User Stories* - pequenas tarefas focadas).
- **Skill:** `bmad-check-implementation-readiness`
  - **O que faz:** Faz uma validação rigorosa para certificar de que o PRD, o design UX e a Arquitetura estão devidamente alinhados antes de autorizar o desenvolvimento.

### 🔹 Fase 4: Implementação (Desenvolvimento)
Esta é a fase de mão na massa. Trata-se de um ciclo (loop) repetido até o fim do projeto/épico.
1. **`bmad-sprint-planning`:** Cria o plano de desenvolvimento (Sprint) utilizando as histórias mapeadas.
2. **`bmad-create-story`:** Prepara de maneira isolada o contexto para a próxima tarefa/história a ser codificada.
3. **`bmad-dev-story`:** (Agente Dev) Ponto central onde o desenvolvedor escreve o código efetivo e roda os testes.
4. **`bmad-code-review`:** (Agente Revisor) Uma inspeção aprofundada (*Code Review*) buscando edge cases e bugs. Se aprovado, avança para a próxima história. Se reprovado, volta para o `dev-story`.
5. **`bmad-retrospective`:** (Opcional) Retrospectiva feita ao finalizar todas as tarefas de um Épico para extrair lições aprendidas e avaliar sucesso.

---

## 3. Atalho de Desenvolvimento Rápido (Quick Dev)

Se a demanda for pequena, for apenas um ajuste pontual (fix/bug), ou se o fluxo inteiro for muito oneroso para a tarefa atual, utilize este atalho:

1. Chame a skill **`bmad-spec`**: Ele vai destilar sua ideia, anotação ou input rápido para um contrato técnico enxuto (`SPEC.md`).
2. Em seguida, chame **`bmad-quick-dev`**: O agente vai implementar todo o código e revisar em um ciclo unificado, sem necessitar da cadeia longa de planejamento arquitetônico do fluxo normal.

---

**Como invocar?**
Basta abrir o chat da IA e dizer: *"Execute a skill `[nome-da-skill]`"* e responder às eventuais perguntas do agente. 
Exemplo de início prático: *"Por favor, execute o `bmad-generate-project-context` para mapear nosso projeto atual"*
