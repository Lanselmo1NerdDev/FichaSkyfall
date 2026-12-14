---
title: "Arquitetura Técnica: FichaSkyfall"
status: approved-baseline
created: "2026-12-09"
inputs:
  - "prds/prd-FichaSkyfall-2026-06-03/prd.md"
  - "ux-designs/ux-FichaSkyfall-2026-06-03/DESIGN.md"
  - "skyfall-rules-spec.md (Contrato Mecânico Livro 1.0 + Mapa PDF 0.7)"
  - "Análise arquitetural do gerador-ficha-tormenta20 (Fichas de Nimb)"
---

# Arquitetura Técnica: FichaSkyfall

## 1. Princípios Arquiteturais

1. **Local-First & Core Livre:** Criar, editar, subir de nível, rolar dados, consultar a enciclopédia e exportar PDF funcionam 100% no navegador, **sem login e sem backend** (`localStorage` / IndexedDB). A conta Supabase é opcional e destrava **sincronização em nuvem** e **Campanhas do Mestre**.
2. **Motor de Regras 100% Puro (`src/engine/`):** Zero dependências de React, DOM ou Supabase. Toda derivação da ficha é executada por um pipeline determinístico e idempotente (`recalculateSheet`), modularizado em etapas pequenas e coberto por testes unitários em Vitest.
3. **Catálogo Data-Driven + `DataRegistry`:** Todas as entidades do livro (11 Legados + 5 de Universos Alternativos, 4 Maldições, 20 Antecedentes, 3 Classes, 18 Trilhas, Deusas/Bênçãos, 90 Magias, Equipamentos) vivem como objetos TypeScript fortemente tipados. O `DataRegistry` resolve suplementos/universos ativos e aplica **Restrições de Campanha** transparentemente.
4. **Explicabilidade & Edição Livre Segura:** Todo número derivado carrega sua trilha de origem (`SheetBonus.source`), permitindo explicar ao jogador como cada Proteção, PV, PE, RD ou Perícia foi calculado. Overrides manuais do jogador/mestre vivem em campos explícitos (`manualOverrides`) e são preservados com indicador visual durante recálculos.
5. **Regras de Wizard Puras (`src/engine/wizardRules/`):** A definição de quais passos existem e quando cada passo está completo vive em funções puras compartilhadas entre o Wizard de Criação e o Assistente de Subida de Nível.
6. **Identidade Visual Skyfall (Mobile-First):** Tema escuro de fantasia trágica (`#120C0D`, Carmesim `#5C1D24`, Dourado `#D4AF37`, `Cinzel` + `Inter`, conforme `DESIGN.md`), com suporte a tema claro/alto contraste e ergonomia de uma mão na mesa presencial.

---

## 2. Stack Tecnológica

| Camada | Escolha | Motivo |
| :--- | :--- | :--- |
| **Frontend** | **React 19 + TypeScript 5 (strict) + Vite 6** | Stack moderna, rápida, sem dívida técnica de versões antigas. |
| **Roteamento** | **React Router v7** (modo SPA) | Lazy loading por rota com retry de chunk. |
| **Estilização & UI** | **Tailwind CSS v4 + shadcn/ui (Radix UI) + Lucide Icons** | Controle total sobre o design system de `DESIGN.md`, acessível (WCAG AA) e enxuto no mobile. |
| **Estado & Persistência Local** | **Zustand** + `persist` middleware (`localStorage`) | Simples, tipado, sem boilerplate excessivo; sincroniza de forma limpa com Supabase quando autenticado. |
| **Testes** | **Vitest + Testing Library** | Testes ultra-rápidos para o motor de regras, catálogos, `wizardRules` e exportação PDF. |
| **Exportação PDF** | **`pdf-lib`** | Preenchimento client-side direto no `public/ficha-skyfall-oficial.pdf` (8 páginas, 1.0) + remoção opcional de páginas vazias e overflow automático. |
| **Rolador de Dados** | Motor determinístico próprio + UI de bandeja 2D (e suporte opcional a `@3d-dice/dice-box` lazy-loaded) | Rolagens instantâneas em mobile fraco com opção de dados 3D no desktop/celulares capazes; suporte nativo a Vantagem/Desvantagem, Crítico, `Ampliar X+` e Dado de Catarse (`1d6`). |
| **Backend / Auth / DB** | **Supabase** (Auth + PostgreSQL + RLS) | Exclusivo para contas, sincronização de fichas na nuvem e gestão de Campanhas + convites `/join/:token`. |
| **Qualidade** | **ESLint (flat config) + Prettier + `tsc --noEmit`** | Tipagem estrita sem `any`, código padronizado para contribuições open-source. |

---

## 3. Estrutura de Diretórios (`FichaSkyfall/`)

```text
FichaSkyfall/
├── public/
│   ├── ficha-skyfall-oficial.pdf    # Template oficial 1.0 editável (8 páginas)
│   └── fonts/
├── supabase/
│   └── migrations/                  # Schema SQL + políticas RLS versionadas
├── src/
│   ├── main.tsx
│   ├── App.tsx                      # Rotas lazy + providers (Auth, Theme, Dice, Toaster)
│   ├── types/                       # Interfaces centrais do domínio Skyfall
│   │   ├── sheet.ts                 # SkyfallSheet, SheetAction, SheetBonus, BonusCondition, Receipts
│   │   ├── attributes.ts            # AttributeKey, Protections, AttributeGenerationMethod
│   │   ├── skills.ts                # SkillId (16 perícias 1.0), ProficiencyLevel, AptitudeEntry
│   │   ├── catalog.ts               # Legacy, Heritage, Curse, Background, Class, Path (Trilha), Spell, Equipment
│   │   ├── campaign.ts              # Campaign, CampaignRestrictions, CampaignInvite
│   │   └── dice.ts                  # DiceRollSpec, DiceRollResult, CatharsisIntervention
│   ├── data/                        # Catálogo oficial tipado (Livro Básico 1.0)
│   │   ├── registry.ts              # DataRegistry (Core + Universos Alt. + Filtro de Campanha)
│   │   ├── skills.ts                # 16 perícias oficiais + lista padrão de Aptidões + idiomas
│   │   ├── conditions.ts            # Apêndice A: Condições
│   │   ├── descriptors.ts           # Apêndice B: Descritores
│   │   ├── core/
│   │   │   ├── legacies/            # 11 Legados + Heranças + Talentos de Legado
│   │   │   ├── curses/              # 4 Maldições + Talentos de Maldição
│   │   │   ├── backgrounds/         # 20 Antecedentes
│   │   │   ├── classes/             # Combatente, Especialista, Ocultista + Talentos
│   │   │   ├── paths/               # 18 Trilhas (Especializadas, Guerra, Místicas)
│   │   │   ├── deities/             # Deusas, Dogmas e Bênçãos
│   │   │   ├── spells/              # Truques, Superficial, Rasa, Profunda (90 magias)
│   │   │   └── equipment/           # Armas, Armaduras, Escudos, Vestimentas, Gerais, Sigilos
│   │   └── alt-universes/           # Módulos opcionais (Sangue Macabro, Codinome Ampulheta)
│   ├── engine/                      # Motor de regras 100% puro (sem React/Supabase)
│   │   ├── recalculateSheet.ts      # Orquestrador do pipeline determinístico
│   │   ├── steps/                   # Etapas modulares (nenhum arquivo > 300 linhas!)
│   │   │   ├── 00-revertRemoved.ts  # Diff via sheetActionHistory + reversão limpa
│   │   │   ├── 01-collectBonuses.ts # Coleta passiva (Legado, Herança, Maldição, Classe, Trilha, Itens, Condições)
│   │   │   ├── 02-attributes.ts     # Camada de atributos efetivos (nunca muta base)
│   │   │   ├── 03-vitals.ts         # PV, Dados de Vida, PE, Limite de Modificações, Fragmentação Arcana
│   │   │   ├── 04-protections.ts    # 6 Proteções + RD de Armadura/Escudo + Penalidade Arcana de Armadura
│   │   │   ├── 05-skills.ts         # 16 Perícias + Aptidões + Regra de acúmulo (p.111 → Expert/Imunidade)
│   │   │   ├── 06-combat.ts         # Iniciativa, Deslocamento, Volume/Sobrecarga, Ataques das armas
│   │   │   └── 07-finalize.ts       # Deduplicação, aplicação de overrides manuais e auditoria
│   │   ├── actions/                 # applyAction, reverseAction, bonusConditions, requirements
│   │   ├── wizardRules/             # Regras puras dos Wizards
│   │   │   ├── creationRules.ts     # getCreationSteps(), isStepComplete(), buildInitialSheet()
│   │   │   └── levelUpRules.ts      # getLevelUpSteps(), applyLevelUp(), revertLevel()
│   │   ├── rest.ts                  # Descanso Curto (DV + PE) e Descanso Longo (p.60)
│   │   ├── dice.ts                  # Rolagem 1d20, Vantagem/Desvantagem, Crítico, Ampliar+, Catarse 1d6
│   │   └── payloadOptimizer.ts      # stripSheetForStorage(), rehydrateSheet(), detectCriticalWipe()
│   ├── pdf/                         # Exportação PDF client-side
│   │   ├── fieldMap07.ts            # Mapeamento tipado dos 216 campos do Ficha Skyfall 0.7.pdf
│   │   ├── exportOfficialPdf.ts     # Preenche template oficial com pdf-lib
│   │   └── extraPages.ts            # Páginas extras de overflow (habilidades, magias, mochila, aptidões)
│   ├── store/                       # Zustand stores (local-first + sync)
│   │   ├── useSheetsStore.ts        # Fichas locais + sincronização nuvem
│   │   ├── useAuthStore.ts          # Sessão Supabase (opcional)
│   │   ├── useCampaignsStore.ts     # Campanhas do Mestre e do Jogador
│   │   └── useDiceStore.ts          # Histórico de rolagens + bandeja global
│   ├── services/                    # Integração Supabase (isolada)
│   │   ├── supabaseClient.ts
│   │   ├── sheetsCloudService.ts
│   │   └── campaignsService.ts
│   ├── components/
│   │   ├── ui/                      # Primitivos shadcn/ui tematizados pelo DESIGN.md
│   │   ├── layout/                  # Navbar, Sidebar, MobileBottomNav, ThemeToggle
│   │   ├── wizard/                  # Wizard de Criação (stepper + passos + preview lateral/mobile)
│   │   ├── level-up/                # Assistente de Subida de Nível (Trilha nv.2, Multiclasse nv.3+)
│   │   ├── sheet/                   # Ficha Digital Interativa (cards + drawers de edição + trackers)
│   │   │   ├── HeaderCard.tsx
│   │   │   ├── AttributesProtectionsGrid.tsx
│   │   │   ├── VitalsBar.tsx        # PV/Temp, PE/Temp, Dados de Vida, Catarse (0-5), Sombra (5), Morte (3), Descanso
│   │   │   ├── SkillsPanel.tsx      # 16 Perícias + Aptidões + clique para rolar com troca de atributo
│   │   │   ├── AttacksInventoryPanel.tsx # Armas empunhadas, Armadura/Escudo vestidos, Volume, T$/P$/K$, Sigilos
│   │   │   ├── AbilitiesPanel.tsx   # Cards no padrão oficial de caixa de habilidade + filtros
│   │   │   ├── SpellsPanel.tsx      # Magias por Camada + indicador de custo PE + penalidade de armadura
│   │   │   ├── DramaNotesPanel.tsx  # Melancolia, Evento Marcante, Idiomas, Notas livres
│   │   │   └── drawers/             # Drawers focados de edição livre (overrides manuais com badge)
│   │   ├── dice/                    # Bandeja/histórico de rolagens + botão "+1d6 Catarse"
│   │   ├── encyclopedia/            # Catálogo pesquisável (Legados, Maldições, Antecedentes, Classes, Trilhas, Magias, Itens)
│   │   └── campaigns/               # Dashboard de Campanha, Restrições granulares, Página /join/:token
│   └── pages/                       # Telas lazy-loaded
│       ├── HomePage.tsx
│       ├── MySheetsPage.tsx
│       ├── WizardPage.tsx
│       ├── SheetPage.tsx
│       ├── EncyclopediaPage.tsx
│       ├── CampaignsPage.tsx
│       ├── CampaignDetailPage.tsx
│       └── JoinCampaignPage.tsx
└── tests/                           # Testes unitários e de integração (Vitest)
```

---

## 4. Modelo de Dados Central (`SkyfallSheet`)

Inspirado diretamente na arquitetura de recibos e camadas do Fichas de Nimb, adaptado 100% para o domínio de **Skyfall RPG**:

```typescript
export type AttributeKey = 'FOR' | 'DES' | 'CON' | 'INT' | 'SAB' | 'CAR';

export type SkillId =
  | 'apresentacao' | 'arcanismo' | 'cultura' | 'diplomacia' | 'doutrinas'
  | 'furtividade' | 'intimidacao' | 'intuicao' | 'magitec' | 'malandragem'
  | 'manipulacao' | 'medicina' | 'natureza' | 'percepcao' | 'preparo_fisico';

export type ProficiencyRank = 'none' | 'proficient' | 'expert';

export type BonusSource =
  | { type: 'legacy'; id: string; label: string }
  | { type: 'heritage'; id: string; label: string }
  | { type: 'curse'; id: string; label: string }
  | { type: 'background'; id: string; label: string }
  | { type: 'class'; id: string; label: string }
  | { type: 'path'; id: string; label: string }
  | { type: 'talent'; id: string; label: string }
  | { type: 'equipment'; id: string; label: string }
  | { type: 'condition'; id: string; label: string }
  | { type: 'manual'; label: string };

export interface ClassLevelRecord {
  characterLevel: number;        // 1..12
  classId: 'combatente' | 'especialista' | 'ocultista';
  hpGainMethod: 'fixed' | 'roll';
  hpRollValue?: number;          // Valor rolado se method === 'roll'
  choices: Record<string, unknown>; // Trilha, Talento, Magias, Façanha, etc.
}

export interface SkyfallSheet {
  id: string;
  schemaVersion: number;
  campaignId?: string;
  updatedAt: string;
  lastEditedBy?: { userId: string; name: string; at: string };

  // Identidade
  name: string;
  pronouns?: string;
  playerName?: string;
  status: 'draft' | 'complete';
  notes?: string;
  presentationPhrase?: string;
  motivation?: string;

  // Escolhas estruturais (fonte da verdade)
  legacyId: string;
  heritageId: string;
  curseId?: string;
  backgroundId: string;
  deityId?: string;
  level: number;                 // 1..12
  classLevels: ClassLevelRecord[];
  pathIds: string[];             // 1 trilha (nv.2) ou até 2 trilhas (nv.7 Multitrilha)
  advancedPathIds: string[];     // Trilhas com características avançadas (nv.7)
  occultistTradition?: 'foco' | 'inata' | 'invocacao';
  spellcastingAttribute?: 'INT' | 'SAB' | 'CAR';

  // Atributos base (imutáveis por efeitos temporários)
  attributeMethod: 'fixed' | 'rolled' | 'in_order';
  baseAttributes: Record<AttributeKey, number>;
  tempAttributes?: Partial<Record<AttributeKey, number>>; // Derivado de condições/buffs

  // Perícias, Aptidões, Idiomas & Proficiências
  skillRanks: Record<SkillId, ProficiencyRank>;
  aptitudes: Array<{ name: string; rank: ProficiencyRank }>;
  languages: string[];
  equipmentProficiencies: string[];
  protectionProficiencies: AttributeKey[];

  // Habilidades, Talentos e Magias
  talentIds: string[];
  spellIds: string[];
  trickIds: string[];
  customAbilities: CustomAbility[];

  // Equipamento, Volume & Moedas
  inventory: InventoryItem[];
  equippedArmorId?: string;
  equippedShieldId?: string;
  wieldedMainHandId?: string;
  wieldedOffHandId?: string;
  wornClothingSlots: Partial<Record<'cabeca' | 'torso' | 'maos' | 'pes' | 'joia1' | 'joia2', string>>;
  currency: { trocados: number; pilas: number; kurmacs: number };

  // Recursos de Sessão (rastreamento vivo na mesa)
  session: {
    currentHp: number;
    tempHp: number;
    hitDiceUsed: number;
    currentEp: number;           // Pontos de Ênfase atuais
    tempEp: number;
    catharsis: number;           // 0..5
    shadowPointsSpent: number;   // 0..5 (irreversível; >=3 metade cura mágica, 5 = 0 cura)
    deathSavesFailed: number;    // 0..3
    shortRestsSinceLong: number; // 0..2
    activeConditionIds: string[];
    melancholyTriggeredInScene?: boolean;
    eventTriggeredInScene?: boolean;
  };

  // Auditoria & Reversão (padrão Fichas de Nimb)
  actionHistory: SheetActionHistoryEntry[];
  appliedBonuses: SheetBonus[];

  // Overrides manuais pós-wizard (preservados em todos os recálculos)
  manualOverrides?: {
    maxHp?: number;
    maxEp?: number;
    bonusHp?: number;
    bonusEp?: number;
    bonusProtection?: Partial<Record<AttributeKey, number>>;
    bonusRd?: number;
    displacement?: number;
    maxVolume?: number;
    bonusInitiative?: number;
  };

  // Snapshot derivado (recomputado integralmente em recalculateSheet)
  computed: ComputedSheetValues;
}
```

---

## 5. Pipeline Determinístico `recalculateSheet(sheet, options)`

Dividido em etapas pequenas e puras em `src/engine/steps/`:

1. **`00-revertRemoved.ts`:** Compara talentos/origens/itens removidos contra `actionHistory` e desfaz exatamente os recibos (`SheetActionReceipt`) da fonte removida.
2. **`01-collectBonuses.ts`:** Zera `appliedBonuses` e coleta todos os bônus passivos de Legado, Herança, Maldição, Antecedente, Classes (todos os níveis em `classLevels`), Trilhas (iniciais/avançadas), Talentos, Equipamentos vestidos/empunhados e Condições ativas.
3. **`02-attributes.ts`:** Resolve `effectiveAttributes = baseAttributes + tempAttributes` (nunca muta `baseAttributes`), calcula bônus de INT (`floor(max(0, INT)/2)` escolhas de truque/perícia) e Limite de Fragmentação Arcana (`CAR + 2 × prof`).
4. **`03-vitals.ts`:** Calcula `proficiencyBonus` (`+2/+3/+4`), `maxHp` (1º nível + níveis seguintes + `CON × nível` retroativo + bônus como *Resistir à Praga* do Aetherídeo), `maxEp` (`3 × nível + bônus`), `maxModEp` (`prof + bônus Tradição Inata`) e lista de Dados de Vida por classe.
5. **`04-protections.ts`:** Calcula as **6 Proteções** (`10 + attr + prof? + bônus`), a **Redução de Dano Física** da armadura vestida + escudo empunhado (somente se proficiente!), a **Penalidade de PE em Conjuração por Armadura/Escudo** (`+RD` para magias não-legado/não-truque) e imunidades/resistências a tipos de dano (com promoção automática de dupla resistência na criação → **Imunidade**).
6. **`05-skills.ts`:** Calcula os bônus das **16 perícias oficiais + Aptidões**, aplicando a regra da p. 111 (duplicata entre Legado/Herança/Maldição/Antecedente → **Expert**).
7. **`06-combat.ts`:** Calcula Iniciativa (`DES + bônus`), Deslocamento (com penalidade de sobrecarga se `usedVolume > maxVolume`), Volume usado vs. Limite de Volume (Tabela 3-1) e tabela de Ataques das armas (bônus de ataque, dano, crítico, descritores, `Ampliar X+` do Combatente).
8. **`07-finalize.ts`:** Aplica `manualOverrides` (sem apagar a explicação do valor calculado!), ajusta limites de `currentHp`/`currentEp` e deduplica listas.

---

## 6. Arquitetura de Nuvem e Campanhas (Supabase)

### 6.1. Schema SQL (PostgreSQL + RLS)
- **`profiles`**: `id (uuid FK auth.users)`, `display_name`, `created_at`
- **`campaigns`**: `id (uuid)`, `owner_id (uuid FK auth.users)`, `name (text, max 100)`, `starting_level (int 1..12)`, `restrictions (jsonb)` (IDs bloqueados de `legacies`, `curses`, `classes`, `paths`, `altUniversesEnabled`), `invite_token (uuid unique)`, `status ('active' | 'archived')`, `created_at`
- **`campaign_members`**: `campaign_id`, `user_id`, `role ('master' | 'player')`, `joined_at` (PK composta)
- **`sheets`**: `id (uuid)`, `owner_id (uuid FK auth.users)`, `campaign_id (uuid nullable FK campaigns)`, `name (text)`, `status ('draft' | 'complete')`, `summary (jsonb)` (nome, nível, legado, classe, trilha — para renderizar dashboards sem carregar payload pesado), `sheet_data (jsonb)` (armazenado **stripped**), `last_edited_by (uuid)`, `last_edited_at (timestamptz)`, `updated_at (timestamptz)`

### 6.2. Políticas RLS
- **Jogador:** `SELECT/INSERT/UPDATE/DELETE` nas próprias fichas (`owner_id = auth.uid()`). `SELECT` nas campanhas em que é membro.
- **Mestre:** `SELECT/UPDATE/DELETE` nas próprias campanhas (`owner_id = auth.uid()`) e `SELECT/UPDATE` em todas as `sheets` com `campaign_id` pertencente a uma campanha sua.
- **Convite `/join/:token`:** RPC `join_campaign_by_token(p_token uuid)` (`SECURITY DEFINER`) valida o token ativo, insere o usuário em `campaign_members` (idempotente) e retorna os dados básicos da campanha sem expor tokens de outras campanhas.

### 6.3. Sincronização Segura Local ↔ Nuvem
- Fichas criadas sem login ficam no `localStorage` (Zustand `persist`).
- Ao fazer login, o usuário pode **subir fichas locais para a nuvem** com um clique (ou automaticamente ao vincular a uma Campanha).
- Todo envio à nuvem passa por `stripSheetForStorage()` + `detectCriticalWipe()` (bloqueando saves que corromperiam atributos + perícias + inventário simultaneamente).

---

## 7. Exportação PDF (`src/pdf/`)

- Carrega `public/ficha-skyfall-oficial.pdf` (cópia de `Ficha Skyfall RPG - Versão editável.pdf`, 8 páginas — 100% compatível com o Livro Básico 1.0) via `fetch` + `PDFDocument.load()` (`pdf-lib`).
- Sanitiza caracteres para WinAnsi (`CP1252`), evitando quebras com travessões/aspas tipográficas.
- Preenche os campos mapeados em `fieldMap10.ts` (corrigindo a inversão de `PercTot`/`PercOut` e ordenação de `Apti3..1` já detectadas na Fase 0).
- **Páginas inteligentes:** remove automaticamente páginas vazias opcionais (ex.: páginas 4–5 de habilidades extras ou 6–8 de magias para personagens não-conjuradores) e gera **páginas extras de overflow (`extraPages.ts`)** apenas se exceder 24 itens, 27 habilidades ou 27 magias.
- Nome do arquivo gerado: `{slug-nome}-{classe}-nv{nivel}.pdf`.
