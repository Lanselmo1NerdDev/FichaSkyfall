---
title: "Especificação Técnica: Integração FichaSkyfall ↔ Roll20 (Ficha Oficial CapyCat Games)"
status: approved-baseline
created: "2026-12-25"
target_sheet: "Roll20/roll20-character-sheets/Skyfall (skyfallofficial — CapyCat Games)"
---

# Integração FichaSkyfall ↔ Roll20

## 1. Objetivo e Visão de Produto

Permitir que mesas de **Skyfall RPG** no **Roll20** (tanto contas **Free** quanto **Pro**) usem o **FichaSkyfall** sem atrito, atendendo dois perfis reais da mesma mesa:

1. **Fluxo Principal — Ponte ao Vivo + HP Sync (estilo Beyond20):** Jogadores no desktop usam a ficha viva do **FichaSkyfall** (com Efeitos Ativos, Condições, `Ampliar X+`, Catarse, Descanso e Subida de Nível) enquanto rolam direto no chat do **Roll20** usando os **Roll Templates oficiais da CapyCat Games**, mantendo **PV (e opcionalmente PV Temp / PE)** sincronizados com a ficha e o **Token** no mapa.
2. **Fluxo do Mestre / Fallback Mobile — Exportação e Sincronização Completa de Ficha:** Ao abrir a ficha de qualquer personagem da campanha (ou a própria ficha), o **Mestre** (ou jogador com permissão) exporta/envia a ficha inteira do **FichaSkyfall** diretamente para a **ficha oficial da CapyCat no Roll20** — ideal para jogadores no **celular/tablet** ou com dificuldade para manter duas abas abertas.

---

## 2. Arquitetura Unificada (Extensão MV3 + Bridge no FichaSkyfall)

Ambas as capacidades vivem na **mesma extensão de navegador** (`roll20-extension/`, Manifest V3 — Chrome/Edge/Brave/Firefox) conectada a um módulo leve no frontend do `FichaSkyfall` (`FichaSkyfall/src/roll20/`).

```mermaid
flowchart LR
    subgraph Web["Aba: FichaSkyfall (React)"]
        UI["SheetPage / Vitals / DiceStore"]
        Mapper["src/roll20/ (Mapper + Formatter)"]
        Bridge["roll20Bridge.ts (window.postMessage)"]
        UI --> Mapper --> Bridge
    end

    subgraph Ext["Extensão FichaSkyfall Roll20 Bridge (MV3)"]
        CS1["content-skyfall.js"]
        SW["background.js (Service Worker Router)"]
        CS2["content-roll20.js (ISOLATED world)"]
        PS["page-roll20.js (MAIN world)"]
        Bridge <--> CS1 <--> SW <--> CS2
        CS2 <-->|"CustomEvent"| PS
    end

    subgraph R20["Aba: Roll20 (app.roll20.net/editor)"]
        Chat["#textchat-input (Chat + 3D Dice)"]
        Backbone["window.Campaign.characters + BackboneFirebase"]
        Tokens["Tokens no Mapa (updateTokensByName)"]
        CS2 --> Chat
        PS <--> Backbone
        Backbone --> Tokens
    end
```

### Por que esta arquitetura funciona em contas Free e Pro?
- **Chat (`content-roll20.js`):** Escreve no `#textchat-input textarea`, seleciona `#speakingas` com o nome do personagem e dispara `button.click()`. Zero dependência de Roll20 API/Mod (Pro).
- **Atributos, HP Sync e Importação (`page-roll20.js` no `MAIN` world):** A ficha oficial da CapyCat (`Skyfall/sheet.json`) tem `"legacy": false` e **não** é uma ficha Beacon (como D&D 2024). Ela usa o modelo padrão `character.attribs` do Backbone/Firebase do Roll20, exatamente como o D&D 5e OGL que o Beyond20 manipula há anos.
- **Permissões nativas respeitadas (sem bypass):**
  - Qualquer jogador pode atualizar atributos (`pvatuais`, etc.) dos personagens onde aparece em `controlledby`.
  - Criar um personagem novo no Journal (`Campaign.characters.create`) requer `window.is_gm === true` (Mestre da mesa no Roll20), alinhado exatamente ao fluxo do Mestre.

---

## 3. Módulo 1 — Ponte de Rolagens ao Vivo (Opção 2)

### 3.1 Protocolo de Mensagens (`FichaSkyfall ↔ Extensão`)

O `FichaSkyfall` não depende da extensão estar instalada; ele apenas publica mensagens estruturadas via `window.postMessage` (e detecta a extensão via handshake `SKYFALL_EXT_PING` / `SKYFALL_EXT_PONG` para exibir um indicador discreto **"Roll20 Conectado"** na barra superior da `SheetPage`).

| Evento (`type`) | Direção | Payload resumido |
| :--- | :--- | :--- |
| `SKYFALL_EXT_PING` / `PONG` | Bidirecional | `{ version, roll20Tabs: [{ tabId, title, isGm, hasOfficialSheet }] }` |
| `SKYFALL_ROLL_EVENT` | Web → Ext | `{ sheetId, characterName, spec: DiceRollSpec, result?: DiceRollResult, rollCategory, context }` |
| `SKYFALL_CARD_EVENT` | Web → Ext | `{ sheetId, characterName, cardKind: 'action' \| 'spell' \| 'characteristic', payload }` |
| `SKYFALL_CATHARSIS_EVENT` | Web → Ext | `{ sheetId, characterName, originalLabel, mode: 'add' \| 'subtract', dieRoll?, newTotal? }` |
| `SKYFALL_VITALS_SYNC` | Web → Ext | `{ sheetId, characterName, roll20CharId?, vitals: { currentHp, maxHp, tempHp, currentEp, maxEp, tempEp, shadowPointsSpent } }` |
| `ROLL20_VITALS_CHANGED` | Ext → Web | `{ roll20CharId, characterName, vitals: { currentHp?, maxHp?, tempHp?, currentEp?, maxEp?, tempEp?, shadowPointsSpent? } }` |
| `SKYFALL_EXPORT_SHEET` | Web → Ext | `{ sheetId, characterName, mode: 'create' \| 'update', mergeOptions, mapped: Roll20SkyfallCharacterPayload }` |
| `ROLL20_EXPORT_RESULT` | Ext → Web | `{ ok, action: 'created' \| 'updated', roll20CharId?, characterName, warnings: string[], error? }` |

### 3.2 Modos de Rolagem no Chat do Roll20

Configurável no popup da extensão e no `Roll20Modal`:
1. **Modo Nativo Roll20 — Com Dados 3D *(Padrão aprovado, estilo Beyond20 clássico)***: O `FichaSkyfall` calcula todos os modificadores, Efeitos Ativos, Vantagem/Desvantagem (`2d20kh1`/`3d20kh1`), bônus e `Ampliar X+` e envia a **fórmula real de dados** (`[[1d20cs>20 + 6[MOD] + 1d4[Orientação]]]`) dentro do **Roll Template oficial da CapyCat** correspondente (`atkdmg`, `skillroll`, `actspell`, `characteristic`).
   - **Vantagens:** Dispara os **Dados 3D nativos do Roll20** na mesa, usa o RNG auditável do Roll20 (QuantumRoll) e envia Iniciativa direto ao **Turn Tracker (`&{tracker}`)**.
   - Na bandeja do FichaSkyfall, o card fica marcado como *"Rolado no Roll20 (3D)"* mantendo os botões rápidos de **Rolar Dano**, **Dano + Ampliar**, **Dano Crítico** e **Catarse (±1d6)** (cada um rolando em 3D no Roll20).
2. **Modo Espelho da Bandeja do FichaSkyfall *(Opcional nas configurações)***: Rola na bandeja do `FichaSkyfall` (`rulesApi.rollDice()`) com Catarse pós-rolagem somada no mesmo total e `Ampliar X+` automático, e espelha o resultado exato nos mesmos Roll Templates oficiais da CapyCat (sem animação 3D no Roll20).

### 3.3 Mapeamento para os 4 Roll Templates Oficiais da CapyCat

Verificado diretamente em `Roll20/roll20-character-sheets/Skyfall/ficha.html` (linhas 2212–2456):

#### A. Testes de Atributo, Perícia, Aptidão e Iniciativa → `&{template:skillroll}`
```text
&{template:skillroll} {{character=NOME}} {{pericia=Percepção (SAB)}} {{rolagem=[[1d20 + 4[SAB] + 2[PROF] + 1d4[Orientação]]]}}
```
- **Vantagem / Desvantagem / Persistência Élfica (`extraAdvantageDice`):**
  - Normal: `1d20`
  - Vantagem: `${2 + extra}d20kh1` (ex.: `2d20kh1` ou `3d20kh1`)
  - Desvantagem: `${2 + extra}d20kl1`
- **Iniciativa:** Adiciona `&{tracker}` dentro da fórmula inline (`[[1d20 + 3[INI] &{tracker}]]`) quando a opção "Enviar ao Turn Tracker" estiver ligada (exige token selecionado no Roll20).
- **Efeitos Ativos aplicados (`appliedEffectLabels`):** Podem ser exibidos no campo `{{reroll=...}}` (que o template renderiza no rodapé) como legenda discreta, ex.: `Efeitos: Orientação (+1d4)`.

#### B. Ataques e Dano → `&{template:atkdmg}`
```text
&{template:atkdmg} {{character_name=NOME}} {{rname=Espada Longa}} {{mod=+6}} {{attack=1}} {{r1=[[1d20cs>20 + 4[FOR] + 2[PROF]]]}} {{range=1,5m}} {{damage=1}} {{dmg1flag=1}} {{dmg1=[[1d8 + 4[FOR]]]}} {{dmg1type=Cortante}} {{crit1=[[1d8[CRIT]]]}} {{desc=Ampliar 15+: +1d6}} {{globaldamage=[[0]]}}
```
- **Atenção ao template `atkdmg` oficial:** O template só renderiza `{{crit1}}` automaticamente quando `{{#rollWasCrit() r1}}` dispara (`cs>20`), e `{{globaldamage}}` só aparece se for diferente de `0` (`{{#^rollTotal() globaldamage 0}}`).
- **Dano extra de Efeitos Ativos (`extraDamageDice`):** Mapeado para `{{dmg2flag=1}} {{dmg2=[[...]]}} {{dmg2type=...}}`!
- **Ataque separado do Dano:** O `FichaSkyfall` já permite rolar ataque primeiro e dano depois (para aplicar `Ampliar X+` ou Catarse antes do dano). O template `atkdmg` suporta enviar só `{{attack=1}}` na primeira mensagem e só `{{damage=1}} {{dmg1flag=1}}` na segunda!

#### C. Habilidades e Magias (Cartão Completo) → `&{template:actspell}`
```text
&{template:actspell} {{character_name=NOME}} {{tipoacao=Acao}} {{nameaction=Bola de Fogo}} {{custoacao=3PE}} {{descritores_actions=Fogo, Evocação}} {{alcance_actions=18m}} {{alvo_actions=Esfera 6m}} {{duracao_actions=Instantânea}} {{efeito_actions=...}} {{modificacoes=1}} {{modcheckone=[[1]]}} {{customod_actions=+1 PE}} {{tipomod_actions=ADICIONA}} {{description_actions=...}}
```
- Valores válidos de `tipoacao` para exibir o ícone oficial da CapyCat: `Acao`, `Bonus`, `Livre`, `Passiva`, `Reacao`.
- Suporta até 10 modificações (`modcheckone` .. `modcheckten`, atenção ao typo oficial **`modcheckeigth` / `customodeigth` / `tipomodeigth` / `descriptioneigth`** no template da CapyCat!).

#### D. Características, Legado, Melancolia, Catarse → `&{template:characteristic}`
```text
&{template:characteristic} {{character_name=NOME}} {{name=Catarse (+1d6)}} {{description=Intervenção em Percepção: [[1d6]]}}
```

#### E. Fallback Seguro (`&{template:default}`)
A extensão detecta automaticamente no `page-roll20.js` se a mesa usa a ficha oficial (verificando `window.CHARSHEET_NAME === 'skyfallofficial'` ou a presença dos templates `skillroll`/`atkdmg`/`actspell` no HTML da ficha). Se a mesa estiver usando outra ficha (ou nenhuma), degrada graciosamente para `&{template:default}`.

---

## 4. Módulo 2 — Estudo e Arquitetura do HP Sync (Sincronização de PV)

### 4.1 Como o Beyond20 faz no Roll20 (Verificado em `kakaroto/Beyond20/src/roll20/page-script.js`)

O Beyond20 injeta um script no contexto da página do Roll20 (`MAIN` world) que executa 4 passos:
1. Localiza o personagem em `window.Campaign.characters` pelo nome normalizado (`toLowerCase().trim()`).
2. Garante que os atributos estejam hidratados via Firebase (mesmo se a ficha nunca foi aberta naquela sessão):
   ```js
   async function loadCharacterAttributes(character) {
     if (!character.attribs.backboneFirebase) {
       character.attribs.backboneFirebase = new BackboneFirebase(character.attribs);
       await character.attribs.backboneFirebase.reference.once('value');
     }
   }
   ```
3. Atualiza o atributo na coleção `character.attribs` (`attr.set('current', ...); attr.set('max', ...); attr.save();`) — criando o atributo se ainda não existir (`character.attribs.create(...)`).
4. Propaga imediatamente para todos os **Tokens** no mapa vinculados àquele personagem:
   ```js
   character.updateTokensByName("pvatuais", attr.id);
   ```

### 4.2 Particularidade Crítica da Ficha Oficial de Skyfall RPG (CapyCat)

Diferente do D&D 5e OGL (que guarda `current` e `max` juntos em um único atributo `hp`), a ficha oficial de Skyfall RPG usa **atributos separados**:

| Barra do Token | Conceito no FichaSkyfall | Toggle na Extensão | Atributo na Ficha Oficial Roll20 | Campo `current` | Campo `max` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Barra 1 (PV)** | PV Atual + PV Temporário / PV Máximo | `syncHp` + `syncTempHp` | `pvatuais` | **`String(currentHp + (syncTempHp ? tempHp : 0))`** *(ex.: `12/10`)* | **`String(maxHp)`** |
| — *(ficha)* | PV Máximo (campo visível) | `syncHp` | `pontosdevida` | `String(maxHp)` | `""` |
| — *(ficha)* | PV Temporário (campo visível) | `syncTempHp` | `pvtemporario` | `String(tempHp)` | `""` |
| **Barra 2 (PE)** | PE Atual + PE Temporário / PE Máximo | `syncEp` + `syncTempEp` | `character_enfase_atual` | **`String(currentEp + (syncTempEp ? tempEp : 0))`** *(ex.: `12/10`)* | **`String(maxEp)`** |
| — *(ficha)* | PE Máximo (campo visível) | `syncEp` | `character_enfase_final` | `String(maxEp)` | `""` |
| — *(auxiliar)* | PE Temporário (referência/bidirecional) | `syncTempEp` | `character_enfase_temporaria` | `String(tempEp)` | `String(tempEp)` |
| **Barra 3 (Sombra)** | Pontos de Sombra restantes (`5..0`) | `syncShadow` | `pontos_de_sombra` *(numérico para Barra 3)* | **`String(5 - shadowPointsSpent)`** *(começa em `5/5` e diminui conforme usa, ex.: `2/5` após 3 gastos)* | **`"5"`** |
| — *(ficha)* | Pontos de Sombra (5 checkboxes visuais) | `syncShadow` | `shadowcheck_um`..`shadowcheck_cinco` | `"on"` se `i <= shadowPointsSpent` (gastos), senão `"0"` | `""` |

> **Por que esta combinação funciona tão bem nas 3 Barras do Token no Roll20?**
> - **Barra 1 (`pvatuais`):** soma automaticamente `tempHp` no `current` quando `syncTempHp` está ligado (ex.: `12 / 10`), mantendo `pvtemporario` e `pontosdevida` sincronizados na ficha.
> - **Barra 2 (`character_enfase_atual`):** soma automaticamente `tempEp` no `current` quando `syncTempEp` está ligado (ex.: `12 / 10`), mantendo `character_enfase_final` na ficha e `character_enfase_temporaria` guardado para separação precisa.
> - **Barra 3 (`pontos_de_sombra`):** resolve a limitação dos 5 checkboxes separados da ficha oficial criando um contador numérico `5..0` restantes vinculável à Barra 3 do Token (começando em `5/5` e diminuindo conforme usa), mantendo os 5 checkboxes `shadowcheck_um`..`cinco` marcados conforme gastos na ficha!

### 4.3 Arquitetura do HP Sync: Fase 1 (Unidirecional) → Fase 2 (Bidirecional)

| Aspecto | Fase 1 (MVP — Unidirecional, igual Beyond20) | Fase 2 (Bidirecional — Diferencial FichaSkyfall) |
| :--- | :--- | :--- |
| **Direção** | `FichaSkyfall → Roll20` | `FichaSkyfall ↔ Roll20` |
| **Gatilhos** | Alteração de `currentHp`, `tempHp`, `maxHp`, `currentEp`, `maxEp`, `catharsis` (botões `-1/-5/+1/+5`, Descanso, Level Up, Efeitos Ativos) | Além da Fase 1: listener `character.attribs.on('change', ...)` no `page-roll20.js` quando o Mestre aplica dano na bolinha do Token no Roll20 |
| **Proteção Anti-Loop** | Debounce de `250ms` + só envia se houve diff real | `lastSyncedVitals` cache + janela de supressão (`800ms`) + flag `origin: 'roll20'` no `handlePersist` para não re-emitir o que acabou de chegar do Roll20 |
| **Vínculo de Personagem** | 1º tenta `roll20CharId` salvo para aquele `sheetId`; 2º fallback por nome exato (`toLowerCase().trim()`); exibe status na UI ("Vinculado a Kael no Roll20" ou "Personagem não encontrado no Roll20") | Mesmo vínculo persistido em `chrome.storage.local` (`sheetId -> { campaignUrl, roll20CharId, characterName }`) |

### 4.4 Casos de Borda e Permissões no HP Sync
- **Jogador sem permissão de edição no personagem Roll20:** Se o jogador não estiver em `character.get('controlledby')` (nem `"all"`), o Roll20 rejeita o `.save()` no Firebase. O `page-roll20.js` verifica `is_gm || controlledby.includes(currentPlayerId) || controlledby.includes('all')` antes de gravar e avisa claramente na UI: *"Peça ao Mestre para dar permissão de controle ('Pode ser editado e controlado por') ao seu personagem no Roll20."*
- **Mestre editando ficha remota (`isRemoteMasterView`):** Quando o Mestre altera PV de um jogador na `SheetPage` em modo campanha, o `HP Sync` também funciona — como `is_gm === true`, ele consegue atualizar o token daquele jogador no Roll20!
- **Ficha de Skyfall aberta vs. fechada no Roll20:** `loadCharacterAttributes(character)` funciona mesmo com a ficha fechada. Se a ficha estiver aberta, o Roll20 re-renderiza os inputs automaticamente via listener Backbone.

---

## 5. Módulo 3 — Exportador/Importador Completo para o Mestre (Opção 1)

### 5.1 Fluxo de Uso (UX)
1. **Na `SheetPage.tsx`:** Novo botão **"Roll20"** ao lado de "Exportar PDF" (visível tanto para o Mestre em `isRemoteMasterView` quanto para o dono da ficha), abrindo o `Roll20Modal`:
   - **Aba 1 — Ponte ao Vivo:** Status da extensão, toggle de Envio de Rolagens, toggle de HP Sync / PE Sync, modo de rolagem (Nativo Roll20 vs Espelho), sussurro ao Mestre, seleção/vínculo do personagem no Roll20.
   - **Aba 2 — Enviar Ficha para Roll20 (Mestre / Mobile):**
     - Lista personagens existentes na mesa do Roll20 (se a extensão estiver conectada) com opções:
       - **Criar novo personagem no Roll20** *(disponível quando `is_gm === true`)*
       - **Atualizar personagem existente** *(com opção de Merge Seguro!)*
     - **Modo de Merge ao atualizar ficha existente:**
       - `Atualização Completa`: sobrescreve tudo (ideal na primeira exportação).
       - `Preservar Estado de Sessão` *(padrão ao re-exportar)*: atualiza atributos, nível, classes, perícias, ataques, habilidades, magias e equipamentos novos, mas **preserva** `pvatuais`, `pvtemporario`, `character_enfase_atual`, `character_catarse`, `shadowcheck_*`, `deathcheck_*` e moedas já alteradas na mesa do Roll20.
     - **Exportar JSON (`.roll20.skyfall.json`)**: fallback offline sem extensão (ou para backup/compartilhamento com o Mestre).
2. **Na `CampaignDetailPage.tsx` (Visão do Mestre):** Na lista de fichas da campanha (aba `sheets`), botão rápido **"Enviar ao Roll20"** em cada card de personagem — permitindo ao Mestre sincronizar todas as fichas da mesa em segundos!

### 5.2 Como a Extensão Grava no Roll20 (`page-roll20.js`)
1. Se `mode === 'create'` (requer `is_gm`):
   ```js
   const char = window.Campaign.characters.create({
     name: payload.characterName,
     inplayerjournals: 'all', // configurável no modal
   });
   ```
2. Aguarda `loadCharacterAttributes(char)`.
3. Grava todos os atributos escalares (`upsertAttr(char, name, current, max)`).
4. Para cada uma das 5 seções repetitivas (`attacks`, `actions`, `spells`, `equipment`, `characteristics`):
   - Gera IDs únicos no padrão Roll20 (`generateRowID()` — 20 chars começando com `-`, formato Firebase push ID usado pelo Roll20 para que `getSectionIDs()` funcione corretamente!).
   - Ao atualizar uma ficha existente, remove primeiro as linhas antigas da seção (`attr.destroy()`) para evitar duplicatas, e grava as novas com `_reporder_repeating_<sec>` atualizado para preservar a ordem exata.
   - **Pré-computação inteligente (evitando bugs do worker oficial):**
     - Em `repeating_attacks`: já gravamos `atkbonus`, `atkdmgtype`, `rollbase`, `rollbase_dmg` e `rollbase_crit` no formato exato de `do_update_attack` — assim o jogador pode clicar para atacar imediatamente sem precisar abrir e editar a arma!
     - Em `repeating_actions` e `repeating_spells`: já gravamos **tanto** os campos de entrada quanto os campos `*_show` (`nameactionshow`, `custoacaoshow`, `descritores_show`, `informacoes_show`, `alcance_show`, ..., `customod*_show`, `tipomod*_show`, `description*_show`) — evitando o bug de copy-paste existente no sheetworker oficial para modificações 4–10!

---

## 6. Mapeamento Completo e Verificado (`SkyfallSheet → skyfallofficial`)

Todos os nomes de atributos abaixo foram extraídos diretamente de `Roll20/roll20-character-sheets/Skyfall/ficha.html`. **Typos originais da ficha oficial foram preservados intencionalmente** para garantir 100% de compatibilidade.

### 6.1 Cabeçalho, Classes e Recursos

| `SkyfallSheet` | Atributo Roll20 (`attr_*`) | Transformação / Notas |
| :--- | :--- | :--- |
| `sheet.name` | `character_name` | String (também vai em `character.attributes.name`) |
| `sheet.playerName` | `character_player` | String (`""` se indefinido) |
| `sheet.pronouns` | `character_pronoum` | ⚠️ Typo oficial (`pronoum`) |
| `legacy.name` / `legacy.summary` | `character_legacy` / `descriptionlegacy` | Nome + resumo/traços base |
| `heritage.name` / `heritage.description` | `character_heritage` / `descriptionheritage` | Nome + descrição |
| `bg.name` / `bg.summary + definingEvent` | `character_antecedent` / `descriptionantecedent` | Nome + evento marcante |
| `curse.name` / `curse.curseDrawback` | `character_curse` / `descriptioncurse` | Vazio se sem maldição |
| `legacy.melancholy.name` / `description` | `character_melancholy` / `descriptionmelancholy` | Nome + gatilho de melancolia |
| `paths.map(p => p.name).join(' / ')` | `character_trilha` / `descriptiontrilha` | Suporta Multitrilha (nv.7+) |
| 1ª classe em `computed.classLevelsMap` | `character_class`, `character_level`, `descriptionclass` | Nível da 1ª classe |
| 2ª classe (se houver) | `character_second_class`, `character_second_level`, `description_second_class` | `"0"` se não houver |
| 3ª classe (se houver) | `character_third_class`, `character_third_level`, `description_third_class` | `"0"` se não houver |
| `computed.proficiencyBonus` | `proficient_bonus` | Auto-calculado pelo worker (`+2/+3/+4`) |
| `computed.maxHp` | `pontosdevida` (e `pvatuais.max`) | Número como string |
| `session.currentHp` | `pvatuais` (`current`) | Número como string |
| `session.tempHp` | `pvtemporario` | Número como string |
| `computed.totalHitDice` / restante | `dadosdevidatotais` / `dadosdevidaatuais` | Ex.: `"3d8"` ou contagem + tipo (ex.: `"3 (d8)"`) |
| `session.currentEp` / `computed.maxEp` | `character_enfase_atual` (`current` + `max`), `character_enfase_final` | Sincronizado com Barra 2 do Token |
| `session.catharsis` | `character_catarse` | `"0"` .. `"5"` |
| `session.shadowPointsSpent` (1..5) | `shadowcheck_um`, `_dois`, `_tres`, `_quatro`, `_cinco` | `"on"` se `i <= shadowPointsSpent`, senão `"0"` |
| `session.deathSavesFailed` (1..3) | `deathcheck_um`, `_dois`, `_tres` | `"on"` se `i <= deathSavesFailed`, senão `"0"` |

### 6.2 Atributos, Proteções e Combate

| `SkyfallSheet` | Atributo Roll20 (`attr_*`) | Transformação / Notas |
| :--- | :--- | :--- |
| `computed.effectiveAttributes.FOR..CAR` | `character_strength`, `character_dexterity`, `character_constitution`, `character_intelligence`, `character_wisdom`, `character_charisma` | Modificador numérico como string (ex.: `"3"`, `"-1"`) |
| `computed.protections[attr].proficient` | `save_{strength..charisma}_check` | `"1"` se proficiente, `"0"` se não |
| `computed.protections[attr].total` | `save_{strength..charisma}_value` | ⚠️ Ver nota 6.7 sobre `calc_protection` |
| `computed.initiative` | `iniciativa` | Número como string |
| `computed.effectiveDisplacement` | `deslocamento` | Ex.: `"9m"` (inclui especiais se houver) |
| `computed.size` | `tamanho` | Ex.: `"Médio"` |
| `computed.physicalDamageReduction` | `reducaodedano` | Também somado de `repeating_equipment` pelo worker |
| `sheet.languages` + `equipmentProficiencies` | `languages` | Texto formatado (Idiomas + Proficiências) |
| `sheet.spellcastingAttribute` | `spellcasting_attribute` | Select value: `@{character_intelligence}`, `@{character_wisdom}` ou `@{character_charisma}` |
| `computed.spellAttackBonus` | `bonusataquemagia` | Expressão padrão da ficha ou valor calculado |

### 6.3 Perícias (15 Fixas) e Aptidões (3 Slots + Overflow)

Para cada uma das 15 perícias fixas, o prefixo no Roll20 é idêntico ao `SkillId`, **exceto `preparo_fisico` → `preparofisico`** (sem underscore!):
- `apresentacao`, `arcanismo`, `cultura`, `diplomacia`, `doutrinas`, `furtividade`, `intimidacao`, `intuicao`, `magitec`, `malandragem`, `manipulacao`, `medicina`, `natureza`, `percepcao`, **`preparofisico`**.

Para cada perícia `<sk>`:
- `<sk>_proficiency`: `"1"` se `rank === 'proficient' || rank === 'expert'`, senão `"0"`
- `<sk>_especialization`: `"1"` se `rank === 'expert'`, senão `"0"`
- `mod_<sk>`: `String(computed.skills[id].otherBonus)` (bônus extras fora de proficiência/especialização!)

Para **Aptidões** (`sheet.aptitudes`):
- Slots 1 a 3:
  - Nome: **`apidaoum_selectbox`**, **`apidaodois_selectbox`**, **`apidaotres_selectbox`** (⚠️ typo oficial `apidao` sem `t`! Se o nome não estiver na lista fixa das 12 opções do `<select>`, armazenamos o texto mesmo assim e registramos em `repeating_characteristics` como garantia).
  - Proficiência / Especialização / Mod: `aptidaoum_proficiency`, `aptidaoum_especialization`, `mod_aptidaoum` (idem `aptidaodois`, `aptidaotres`).
- **Overflow (> 3 aptidões):** listadas em um card `"Aptidões Adicionais"` em `repeating_characteristics`.

### 6.4 Inventário, Moedas, Volume e Fragmentos

| `SkyfallSheet` | Atributo Roll20 | Notas |
| :--- | :--- | :--- |
| `currency.trocados / pilas / kurmacs` | `trocado`, `pila`, `kilo` | Strings numéricas (`kilo` = Kurmacs/K$) |
| `computed.usedVolume` / `maxVolume` | `volumeatual`, `volumelimite`, `volumeextra` | `volumeextra = maxVolume - baseFormula(FOR)` para manter o total exato mesmo após `calculate_load()`! |
| `computed.usedArcaneFragments` / `limit` | `fragmentosatual`, `fragmentolimite` | Strings numéricas |

**Seção `repeating_equipment` (por item em `sheet.inventory`):**
- `nomeequipamento`: `item.quantity > 1 ? "${item.name} (x${item.quantity})" : item.name`
- `tipoequipamento`: `"Arma"` (`arma_*`), `"Armadura"` (`armadura_*`), `"Escudo"` (`escudo`), ou `"-"` (outros)
- `volumeequipamento`: `String(item.volume * item.quantity)`
- `fragmentoequipamento`: `String(item.arcaneFragments ?? 0)`
- `reducaoequipamento`: `String(item.damageReduction ?? 0)` (somente se equipado, para o worker de `reducaodedano` somar corretamente!)
- `descriptionequipamento`: `item.description` + descritores

### 6.5 Ataques (`repeating_attacks`)

Para cada `ComputedAttack` em `sheet.computed.attacks`:
- `options-flag`: `"0"` (fecha o painel de edição para exibir limpo)
- `atkname`: `attack.name`
- `atkflag`: `"{{attack=1}}"`
- `atkattr_base`: `"@{character_strength}"` .. `"@{character_charisma}"` (conforme `attack.attackAttribute`)
- `atkprofflag`: `attack.isProficient ? "(@{proficient_bonus})" : "0"`
- `atkmod`: diferença residual `attack.attackBonus - attrMod - (isProficient ? prof : 0)`
- `atkrange`: `attack.range ?? "1,5m"`
- `atkcritrange`: `"20"`
- `dmgflag`: `"{{damage=1}} {{dmg1flag=1}}"`
- `dmgbase`, `dmgattr`, `dmgmod`, `dmgtype`: parseados de `attack.damageFormula` + `attack.damageType`
- `dmg2flag`, `dmg2base`, `dmg2type`: se houver `attack.extraDamageDice`
- `atk_desc`: descritores + nota de `Ampliar X+` (se houver)
- **Pré-computados (para rolar imediatamente):** `atkbonus`, `atkdmgtype`, `rollbase`, `rollbase_dmg`, `rollbase_crit`

### 6.6 Habilidades (`repeating_actions`), Magias (`repeating_spells`) e Características (`repeating_characteristics`)

- **`repeating_actions`** (Habilidades ativas de Classe, Trilha, Legado, Herança, Maldição, Antecedente, Talentos e Customizadas):
  - `tipoacao`: `'acao' -> 'Acao'`, `'acao_bonus' -> 'Bonus'`, `'acao_livre' -> 'Livre'`, `'passiva' -> 'Passiva'`, `'reacao' -> 'Reacao'`, `'especial' -> 'Acao'`
  - `nameaction`, `custoacao` (`"-"`, `"rep"`, `"1PE"`..`"5PE"`), `info_actions`, `descritores_actions`, `alcance_actions`, `alvo_actions`, `duracao_actions`, `gatilho_actions`, `ataque_actions`, `acerto_actions`, `erro_actions`, `efeito_actions`, `especial_actions`
  - Modificações 1..10: `modcheckone..modcheckten` (`"1"`), `customod*_actions`, `tipomod*_actions`, `description*_actions` (⚠️ `eigth` no slot 8!)
  - Espelho em todos os `*_show` correspondentes.
- **`repeating_spells`** (Truques e Magias conhecidas em `sheet.trickIds` + `sheet.spellIds`):
  - Mesma estrutura de `repeating_actions`, respeitando os sufixos híbridos da ficha oficial:
    - Com sufixo `_spells`: `info_spells`, `alcance_spells`, `alvo_spells`, `duracao_spells`, `component_spells`, `gatilho_spells`, `ataque_spells`, `acerto_spells`, `erro_spells`, `efeito_spells`
    - Com sufixo `_actions`: `descritores_actions`, `especial_actions` (e também `especial_spells` para cobrir a inconsistência do worker oficial!), mais todos os campos de modificação `*_actions` e `*_show`.
- **`repeating_characteristics`** (Traços passivos, Dogmas/Bênçãos de Deusa, Notas, Resistências/Imunidades, Overrides de Proteção explicados, Aptidões excedentes):
  - `nomecharacteristics`, `descriptioncharacteristics`.

### 6.7 Limitações Conhecidas da Ficha Oficial CapyCat & Mitigações

1. **Proteções com bônus extras (ex.: escudo, talento, override manual):** O sheetworker `calc_protection()` recalcula `save_*_value = 10 + attr + prof` sempre que um atributo muda.
   - *Mitigação:* Gravamos o valor correto em `save_*_value` **e**, quando houver bônus extra diferente da fórmula base, criamos uma nota em `repeating_characteristics` (`"Bônus Extras de Proteção"`) informando o delta para o jogador/Mestre.
2. **Volume e RD recalculados no `sheet:opened`:** `volumelimite` é recalculado pela fórmula base de `FOR`, mas a ficha oficial possui `volumeextra`! Usando `volumeextra = computed.maxVolume - baseVolume(FOR)`, o limite final exibido (`volumelimite_show`) fica **100% fiel**. Já `reducaodedano` soma `reducaoequipamento` — se houver RD extra fora de armadura/escudo (ex.: traço de legado), adicionamos um item virtual de volume `0` (`"RD Passiva (Traços/Talentos)"`) ou nota clara.
3. **Bug do sheetworker da CapyCat nas modificações 4–10:** Como já preenchemos `customod*_show` e `description*_show` diretamente na exportação, os cards aparecem corretos ao abrir (e só seriam afetados se o usuário editar manualmente o card dentro do Roll20).
4. **Custo de PE > 5 em ações/magias:** O `<select name="attr_custoacao">` só possui opções até `5PE` (`-`, `rep`, `1PE`..`5PE`). Se uma habilidade custar > 5 PE ou especial, gravamos o texto no `info_actions`/`info_spells` além de selecionar o valor mais próximo.

---

## 7. Estrutura de Código Proposta & Plano de Fases

### Estrutura no Repositório
```text
FichaSkyfall/src/roll20/
├── types.ts                 # Contratos do protocolo Bridge e payload Roll20
├── roll20RollFormatter.ts   # DiceRollSpec/Result & Cards -> comandos Roll20 (&{template:*})
├── roll20SheetMapper.ts     # SkyfallSheet -> Roll20SkyfallCharacterPayload (puro, 100% testável)
├── roll20Bridge.ts          # Comunicação window.postMessage + estado de conexão com extensão
└── index.ts

FichaSkyfall/src/components/sheet/
└── Roll20Modal.tsx          # Modal unificado (Ponte ao Vivo + HP Sync + Exportação Mestre/JSON)

roll20-extension/            # Extensão Manifest V3 (Chrome/Edge/Brave + Firefox)
├── manifest.json
├── package.json
├── vite.config.ts
├── src/
│   ├── background.ts        # Roteamento entre abas FichaSkyfall <-> Roll20 + storage de vínculos
│   ├── content-skyfall.ts   # Ponte na aba do FichaSkyfall
│   ├── content-roll20.ts    # Postagem no chat + ponte com page-roll20.js
│   ├── page-roll20.ts       # MAIN world: Campaign.characters, HP Sync, Exportador completo
│   └── popup/               # Popup de configurações (Modo rolagem, HP Sync, Whisper, Tab alvo)
└── icons/
```

### Plano de Implementação em 4 Fases

| Fase | Escopo | Entregável verificável |
| :--- | :--- | :--- |
| **Fase 1** | Core puro no `FichaSkyfall` (`src/roll20/`) + testes Vitest | `roll20RollFormatter.ts` + `roll20SheetMapper.ts` cobertos por testes unitários validando todos os templates oficiais e os 337 campos/5 seções repetitivas |
| **Fase 2** | Extensão MV3 — Ponte de Rolagens + HP Sync Unidirecional (`FichaSkyfall → Roll20`) | Rolar perícias, atributos, ataques, dano, iniciativa (`&{tracker}`), magias, habilidades e Catarse no chat do Roll20 + HP/TempHP/PE sincronizados na ficha e barra do Token |
| **Fase 3** | Fluxo do Mestre — Exportador/Importador Completo (`Roll20Modal` + `CampaignDetailPage` + `page-roll20.ts`) | Mestre abre ficha da campanha (ou lista da campanha), clica em "Enviar ao Roll20" (criar ou atualizar com Merge Seguro), e a ficha oficial da CapyCat aparece pronta no Roll20 (mais exportação JSON fallback) |
| **Fase 4** | HP Sync Bidirecional (`Roll20 → FichaSkyfall`) + Polimento | Dano aplicado pelo Mestre direto no Token do Roll20 reflete de volta no FichaSkyfall com proteção anti-loop + guia rápido de instalação da extensão |
