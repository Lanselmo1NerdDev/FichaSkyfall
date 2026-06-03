---
title: "PRFAQ Distillate: FichaSkyfall"
type: llm-distillate
source: "prfaq-FichaSkyfall.md"
created: "2026-06-03"
purpose: "Token-efficient context for downstream PRD creation"
---

## Conceito

- **Produto:** FichaSkyfall — plataforma web gratuita de criação de fichas de personagem para o sistema Skyfall RPG
- **Tipo:** Community-tool / open-source
- **Proposta de valor em uma frase:** "O D&D Beyond que a comunidade brasileira de Skyfall RPG merece — gratuito, acessível, e fiel às regras"
- **Gap de mercado:** Não existe nenhum builder web dedicado para Skyfall RPG. Foundry VTT é pago ($50 USD) + técnico. PDFs da CapyCat são estáticos, sem guia ou cálculos.

## Personas

- **Mestre de Mesa (GM):** Cria campanhas, convida jogadores via link, gerencia a mesa. Dor: gasta tempo explicando regras em vez de jogando.
- **Jogador Iniciante:** Primeira vez com Skyfall RPG. Dor: intimidado pela quantidade de opções, desiste antes da primeira sessão.
- **Jogador Experiente:** Conhece o sistema, quer eficiência. Dor: cálculos manuais, fichas com erros, processo lento.

## Features do MVP (Escopo Definido)

- Wizard linear de criação de ficha: Legado (+ Maldição opcional) → Antecedente → Classe (+ Trilha condicional por nível) → Atributos → Equipamento → Detalhes
- Cada escolha afeta dinamicamente as opções seguintes
- Cálculos automáticos em tempo real (bônus, PV, defesas, perícias)
- Multiclasse completo (regras oficiais do livro)
- Magias detalhadas por classe
- Criação de campanhas pelo mestre (nome, nível inicial, restrições)
- Convite de jogadores via link compartilhável
- Edição livre da ficha pós-wizard (mestre + jogador dono)
- Exportação para PDF (impressão)
- Ficha digital responsiva (uso em mesa virtual e celular presencial)
- Mobile-first design

## Fora do MVP (Explicitamente Adiado)

- Homebrew / regras customizadas
- Importação de fichas existentes de PDF
- Cosméticos pagos (temas visuais para fichas)
- Agente revisor de regras para o usuário (mantido apenas como ferramenta interna de dev)

## Decisões Técnicas Já Tomadas

- **Backend:** Supabase (PostgreSQL)
- **Frontend:** React / TypeScript
- **Regras no banco:** Legados, Classes, Trilhas, Antecedentes, Maldições e bônus como registros no banco de dados. Erratas = update no banco, não no código.
- **Código existente:** `supabaseClient.ts` (configuração Supabase), `Ficha.tsx` (componente React inicial)
- **PDF do livro de regras** (50MB) disponível no projeto para referência

## Cenário Competitivo

- **D&D Beyond:** Benchmark de UX — wizard guiado, cálculos automáticos, tier gratuito. Modelo freemium.
- **Pathbuilder 2e:** Referência de precisão mecânica para builders independentes.
- **Foundry VTT (Skyfall):** Módulo oficial com fichas automatizadas, drag & drop. Barreira: $50 + setup técnico.
- **PDFs da CapyCat Games:** Status quo. Estáticos, sem guia, sem cálculos, sem validação.

## Modelo de Negócio

- Criação de fichas: **gratuito para sempre**
- Monetização futura: itens cosméticos opcionais (temas visuais para fichas)
- Sustentabilidade de longo prazo: parceria com CapyCat Games

## Riscos e Mitigações

| Risco | Severidade | Mitigação |
|-------|-----------|-----------|
| CapyCat dizer "não" → projeto encerra | **CRÍTICO** | Contato informal antes do MVP completo. Histórico da empresa de abraçar a comunidade. |
| Direitos de IP sem autorização formal | ALTO | Apresentar protótipo à CapyCat para validação oficial. |
| Equipe de 1 pessoa, tempo parcial | ALTO | Código open-source para atrair colaboradores. Documentação desde o início. |
| Modelagem de dados das regras complexa | MÉDIO | Agente revisor de IA + comunidade para validação. Design do schema antes do código. |
| Multiclasse + magias no MVP expandem escopo | MÉDIO | Considerar MVP progressivo (single-class primeiro, depois multiclasse). |
| Supabase free tier pode não escalar | BAIXO | Target inicial 100 usuários cabe no free tier. Crescimento depende de parceria CapyCat. |

## Estratégia de Adoção

- Canal primário: Discord oficial do Skyfall RPG (mantido pela CapyCat Games)
- Público já concentrado e engajado
- Sem necessidade de marketing externo na fase inicial

## Equipe e Timeline

- 1 desenvolvedor, tempo parcial (noites e fins de semana)
- Timeline: meses, sem deadline rígido
- Prioridade: fidelidade às regras > velocidade de entrega
- Busca ativa por colaboradores como objetivo paralelo

## Requisitos Não-Funcionais Sinalizados

- Mobile-first (nem todos os jogadores têm computador)
- Responsivo (celular na mesa presencial)
- Arquitetura transferível (possível handoff para CapyCat)
- Documentação técnica como parte do processo de dev
- Open-source (GitHub)

## Perguntas em Aberto para o PRD

- Qual será o fluxo de autenticação? (Supabase Auth? OAuth com Discord?)
- Como o sistema de convite por link funcionará tecnicamente?
- Qual a granularidade de permissões? (Mestre edita todas as fichas da campanha? Ou só a do jogador?)
- O mestre pode restringir opções do wizard na campanha? (Ex.: "nada de Maldição nesta campanha")
- Como lidar com level up? (O wizard é só para criação ou também para avanço de nível?)

## Framings Rejeitados

- "Plataforma completa de RPG digital" → escopo grande demais. Foco é criação de ficha + campanhas.
- "Agente de IA para regras" como feature do produto → descartado por custo de API, risco de imprecisão, e complexidade de infra. Mantido apenas como ferramenta interna.
- "Importação de fichas PDF" no MVP → complexidade técnica (OCR/parsing) não justifica para a V1.
