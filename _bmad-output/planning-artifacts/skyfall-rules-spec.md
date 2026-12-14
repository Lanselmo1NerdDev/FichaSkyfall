---
title: "Especificação Mecânica: Skyfall RPG (Livro Básico 1.0)"
status: verified
created: "2026-12-09"
sources:
  - "Skyfall RPG.pdf (514 páginas — Livro Básico 1.0 oficial)"
  - "Ficha Skyfall RPG - Versão editável.pdf (8 páginas — 1.576 campos AcroForm, Versão 1.0 oficial — TEMPLATE PRIMÁRIO)"
  - "Ficha Skyfall 0.7.pdf (3 páginas — Playtest 0.7, mantido apenas como referência histórica)"
---

# Especificação Mecânica: Skyfall RPG → FichaSkyfall

Este documento consolida todas as fórmulas, entidades, regras de criação, progressão e o mapeamento completo do PDF editável oficial para servir como **fonte única de verdade de engenharia** para o motor de regras (`src/engine`) e os catálogos (`src/data`) do FichaSkyfall.

---

## 1. Alertas Críticos Encontrados na Verificação do Livro vs. Planejamento Anterior

1. **Não existe CA única — existem 6 Proteções (uma por atributo):**
   - `Proteção(ATTR) = 10 + ATTR + (proficiente ? proficiência : 0) + bônus` (p. 20, 154).
   - Ataques físicos miram a **Proteção de DES** (ou FOR em ataques de superioridade); magias/efeitos miram a Proteção especificada (ex.: INT, SAB, CON, CAR).
2. **Armaduras e Escudos concedem Redução de Dano (RD), não CA:**
   - Armaduras leves/pesadas e escudos reduzem dano recebido por ataques contra proteções físicas (p. 227–228).
   - Vestir armadura ou empunhar escudo adiciona **custo extra de PE igual à RD fornecida** ao conjurar magias (exceto truques e magias de legado/maldição — p. 268).
3. **Atributos já são modificadores diretos (sem tabela 3–18 na ficha) e Legados não somam atributos:**
   - Os 3 métodos oficiais (p. 153–154) são **Valores Fixos** (`+3, +2, +1, +1, 0, -1` + `+1` em um atributo, máx. `+3`), **Convencional** (`4d6kh3` convertido pela tabela, soma mín. `+6`) e **Em Ordem** (mesma rolagem em ordem fixa, soma mín. `+4`, com 1 permuta no final). Não existe *point buy*.
   - **INT** concede `floor(max(0, INT) / 2)` escolhas entre **1 Truque Mágico OU 1 Proficiência em Perícia** (p. 19, 155).
   - **CAR** define o **Limite de Fragmentação Arcana** = `CAR + (proficiência × 2)` (p. 19, 241).
4. **Apenas 3 Classes Base + 18 Trilhas Modulares:**
   - Classes (nv. 1–12): **Combatente** (d10), **Especialista** (d8) e **Ocultista** (d6).
   - **Trilhas** são escolhidas no **2º nível** da classe inicial (Características Iniciais) e no **7º nível** (`Trilha Avançada` = Características Avançadas da mesma trilha OU **Multitrilha** pegando uma 2ª trilha).
   - **Multiclasse** é liberada a partir do **3º nível de personagem** (sem pré-requisito de atributo — p. 153), concedendo o **Benefício de 1º Nível** da nova classe e **Talento Expandido** no 2º nível da classe adicional (em vez de 2ª trilha).
5. **Template Oficial 1.0 Confirmado (`Ficha Skyfall RPG - Versão editável.pdf`):**
   - O PDF oficial 1.0 tem **8 páginas** e **1.576 campos AcroForm** 100% alinhados ao Livro 1.0: todas as **16 perícias oficiais + 3 slots de Aptidão**, Volume de Carga, Fragmentos Arcanos, **24 cards de Itens**, **27 cards de Habilidades** e **27 cards de Magias** — eliminando qualquer necessidade de de-para do Playtest 0.7!

---

## 2. Fórmulas e Regras Nucleares (Capítulo 1 & 2)

### 2.1. Bônus de Proficiência por Nível (Tabela 1-1, p. 20)
| Nível de Personagem | Bônus de Proficiência |
| :---: | :---: |
| 1 a 4 | **+2** |
| 5 a 8 | **+3** |
| 9 a 12 | **+4** |

### 2.2. Seis Atributos e Derivados (p. 19–20, 153–155, 219, 241)
- **Atributos:** `FOR`, `DES`, `CON`, `INT`, `SAB`, `CAR`.
- **Teto por Aumento de Atributo (Talento):** `+5` (p. 152). Teto inicial no método Fixo: `+3` (p. 153).
- **Proteção de Atributo:** `10 + valor(ATTR) + (proficiente ? proficiência : 0) + bônus`
  - Proteções Físicas: `FOR`, `DES`, `CON`.
  - Proteções Mentais: `INT`, `SAB`, `CAR`.
- **Iniciativa:** `DES + bônus` (p. 40).
- **Bônus de INT (p. 19, 155):** `Math.floor(Math.max(0, INT) / 2)` escolhas extras de **Truque Mágico** ou **Proficiência em Perícia**.
- **Limite de Fragmentação Arcana (p. 241):** `CAR + (proficiência × 2)`.
- **Limite de Volume / Carga (Tabela 3-1, p. 219):**
  - `FOR <= 0`: `16 + FOR × 2` (`-3 → 10`, `-2 → 12`, `-1 → 14`, `0 → 16`)
  - `FOR >= 1`: `16 + FOR × 3` (`+1 → 19`, `+2 → 22`, `+3 → 25`, `+4 → 28`, ...)
  - Acima do limite: deslocamento pela metade, desvantagem em testes físicos e condição `Desprotegido (físico)`. Limite absoluto = `2 × Limite de Volume`.
- **Ataques (p. 41–42, 155):**
  - Corpo a corpo: `1d20 + FOR + (proficiente ? prof : 0)`, dano = `dado_arma + FOR` (vs. Proteção de `DES`).
  - À distância: `1d20 + DES + (proficiente ? prof : 0)`, dano = `dado_arma + DES` (vs. Proteção de `DES`).
  - Mágico: `1d20 + atributo_chave + (proficiente_magico ? prof : 0)` (vs. Proteção indicada na magia).
  - Crítico (20 natural): dobra quantidade de dados de dano (exceto dados de Catarse); 1 natural = erro crítico.

### 2.3. Pontos de Vida (PV), Dados de Vida e Pontos de Ênfase (PE)
| Classe | Dado de Vida | PV 1º Nível | PV por Nível Seguinte | PE por Nível |
| :--- | :---: | :---: | :---: | :---: |
| **Combatente** (p. 132) | `1d10` | `10 + CON` | `1d10` (ou `6`) `+ CON` | `3 × nível` (3 a 36) |
| **Especialista** (p. 140) | `1d8` | `8 + CON` | `1d8` (ou `5`) `+ CON` | `3 × nível` (3 a 36) |
| **Ocultista** (p. 148) | `1d6` | `6 + CON` | `1d6` (ou `4`) `+ CON` | `3 × nível` (3 a 36) |

- **CON retroativa (p. 19):** aumentar `CON` aumenta os PV de todos os níveis já adquiridos.
- **PE Totais:** `3 × nível_total + bônus` (todas as 3 classes escalam igualmente em `3 PE/nível`).
- **Limite de PE em Modificações (p. 23):** `bônus de proficiência` (+1 para Tradição Inata, +1 por descritor com talento *Estudos Especializados*).
- **Pontos Temporários (PV Temp, PE Temp, Sombra Temp — p. 22):** não acumulam (mantém o maior), consomem antes dos permanentes e duram até o início do próximo descanso.

### 2.4. Recursos de Drama e Sobrevivência
- **Pontos de Catarse (p. 21–22):** intervalo `0` a `5` (máximo fixo = 5). Gastar 1 ponto rola `1d6` (Dado de Catarse) para somar/subtrair em teste/dano (conta para `Ampliar+`) OU ganhar `1d6` PE temporários (ação livre). Ganho via **Melancolia** (1×/cena), **Evento Marcante** (1×/cena), decisão do grupo ou recarga de inimigo.
- **Pontos de Sombra (p. 24):** **5 pontos fixos e irreversíveis** (não se recuperam).
  - `>= 3 gastos`: recupera apenas **metade** dos PV por fontes mágicas.
  - `5 gastos`: **não recupera** PV por fontes mágicas.
- **Testes de Morte (p. 20, 44):** 3 marcadores (estabilização via Primeiros Socorros `SAB CD 10 + 5 × falhas`).
- **Cenas de Descanso (p. 60):**
  - **Descanso Curto** (máx. 2 antes de um longo): gasta até `proficiência` Dados de Vida (recupera `dado + CON` PV cada); recupera `proficiência + (proficiência × dados_gastos)` PE; recupera habilidades de descanso.
  - **Descanso Longo** (6h, ou 4h para Elfes): recupera **todos** os PV e PE; recupera `proficiência` Dados de Vida; recupera todas as habilidades de descanso.

### 2.5. Perícias Oficiais do Livro 1.0 (p. 26–28)
- **Graus:** Não proficiente (`+0`), **Proficiente** (`+proficiência`), **Expert** (`+2 × proficiência`).
- **Regra de Acúmulo na Criação (p. 111):**
  - Proficiência repetida entre **Legado, Herança, Maldição e Antecedente** → promove automaticamente para **Expert**!
  - Resistência a dano repetida entre **Legado, Herança, Maldição e Antecedente** → promove automaticamente para **Imunidade**!
  - Proficiência repetida vinda de **Classe** ou **Magia** → jogador escolhe outra perícia livremente.
- **Troca de Perícia por Proficiência Marcial/Equipamento (p. 221, 227):** durante a criação, pode trocar 1 perícia por proficiência em Armas Marciais, Armas de Fogo, 2 Armas Regionais (ou 1 arma regional conforme classe), Armaduras Leves (Ocultista), Armaduras Pesadas (se já tiver Leves) ou Escudos.
- **Lista das 16 Perícias Base (Livro 1.0):**
  1. `Apresentação` (CAR — substitui Atuação)
  2. `Aptidão` (múltiplas instâncias: Forja, Veneno, Pescaria, Alquimia, Destilação, Cartografia, Alfaiataria, Culinária, Pintura, Artesanato, Navegação [terrestre/aquática/aérea], Instrumentos musicais [percussão/sopro/cordas], etc. — atributo variável)
  3. `Arcanismo` (INT)
  4. `Cultura` (INT — substitui História)
  5. `Diplomacia` (CAR — substitui Persuasão)
  6. `Doutrinas` (INT/SAB — substitui Religião)
  7. `Furtividade` (DES)
  8. `Intimidação` (CAR)
  9. `Intuição` (SAB)
  10. `Magitec` (INT — também funciona como Aptidão)
  11. `Malandragem` (DES — substitui Prestidigitação)
  12. `Manipulação` (CAR — substitui Enganação)
  13. `Medicina` (INT/SAB)
  14. `Natureza` (INT/SAB — unifica Natureza, Adestrar Animais e Sobrevivência)
  15. `Percepção` (SAB — unifica Percepção e Investigação)
  16. `Preparo Físico` (FOR/DES — unifica Acrobacia e Atletismo)

> [!NOTE]
> Em Skyfall RPG (p. 25–26), testes são negociados como `Atributo (Perícia)` — qualquer perícia pode ser rolada com outro atributo se a cena justificar! Na ficha digital e no rolador de dados, exibiremos o atributo padrão sugerido com opção rápida de trocar o atributo na hora da rolagem.

### 2.6. Estrutura de Magia (Capítulo 4, p. 260–303)
- **4 Camadas:** `Truques Mágicos` (0 PE, escalam em Rasa/Profunda), `Camada Superficial` (Ocultista nv. 1+), `Camada Rasa` (Ocultista nv. 5+), `Camada Profunda` (Ocultista nv. 9+).
- **3 Tipos:** `Ofensivo`, `Controle`, `Utilitário`.
- **3 Tradições Ocultistas (p. 149–150):**
  - **Tradição do Foco:** 3 magias no nv. 1 + 1 por nível de Ocultista.
  - **Tradição Inata:** 2 magias no nv. 1 + 1 por nível par de Ocultista; `+1` no limite de PE em modificações.
  - **Tradição da Invocação:** 3 magias + 1 magia `CRIAÇÃO` no nv. 1 + 1 por nível de Ocultista; magias `CRIAÇÃO` custam `-1 PE`.
- **Truques de Ocultista (p. 147):** 3 (nv. 1–4), 4 (nv. 5–8), 5 (nv. 9–12).
- **Atributo-chave de Conjuração:** `INT`, `SAB` ou `CAR` (escolhido no 1º nível de Ocultista, imutável).

---

## 3. Fluxo Oficial de Criação & Progressão (Capítulo 2, p. 63–64, 153)

### 3.1. Wizard de Criação (Nível 1, ou até Nível da Campanha)
1. **Legado + Herança (+ Talento de Legado/Maldição)** + **Maldição (opcional)** — Melancolia automática, tamanho, deslocamento, traços e talentos.
2. **Antecedente** — Escolha de 1 perícia (ou 2 para Erudito), idiomas, equipamento inicial, dinheiro inicial, Evento Marcante e Característica.
3. **Classe (1º nível)** — Combatente (Estilo de Combate + 1 Façanha), Especialista (Especialidade + Artimanhas) ou Ocultista (Atributo-Chave + Tradição + Truques + Magias Iniciais); proficiências em Proteções, Perícias, Aptidões/Idiomas e trocas opcionais de perícia por armas/armaduras.
4. **Atributos** — Escolha do método oficial (**Fixos**, **Convencional 4d6** ou **Em Ordem**); se `INT >= +2`, escolhe `floor(INT/2)` Truques ou Perícias bônus.
5. **Equipamento & Mercado Inicial** — Kit da Classe + Kit do Antecedente + rolagem/valor de Trocados (`T$`) + compra/venda opcional respeitando Limite de Volume.
6. **Detalhes Finais & Apresentação** — Nome, pronomes, motivação, aparência, notas de roleplay, frase de apresentação.
7. *(Se nível inicial > 1 — ex.: Campanha nível 3)*: encadeia automaticamente o **Assistente de Subida de Nível** do nível 2 até o nível alvo (incluindo escolha obrigatória da **Trilha** no nível 2!).

### 3.2. Assistente de Subida de Nível (Níveis 2 a 12)
A cada nível ganho:
- **Nível 3+:** opção de **Multiclasse** (escolher nível em uma das 3 classes).
- **PV do nível:** escolha entre valor fixo (`6` / `5` / `4`) ou rolagem do Dado de Vida (`1d10` / `1d8` / `1d6`) `+ CON`.
- **PE:** `+3 PE` automáticos.
- **Bônus de Proficiência:** atualiza automaticamente nos níveis 5 (`+3`) e 9 (`+4`).
- **2º nível da classe inicial:** escolha obrigatória de **Trilha** (18 opções) → Características Iniciais.
- **2º nível de classe adicional (multiclasse):** **Talento Expandido** (desbloqueia talentos de todas as classes com ≥2 níveis).
- **4º, 6º, 8º, 10º, 12º nível de classe:** escolha de **Talento Adquirido** (de classe, trilha, legado ou maldição — incluindo *Aumento de Atributo*, *Conhecimento Oculto*, etc.).
- **7º nível de classe:** **Trilha Avançada** (aprofundar na trilha atual OU escolher 2ª Trilha).
- **Habilidades específicas de classe por nível** (ex.: Façanhas extras, Talentos Especializados, novas Camadas/Magias/Truques de Ocultista com opção de trocar 1 magia/truque).

---

## 4. Inventário Completo do Catálogo Oficial (`Skyfall RPG.pdf`)

| Categoria | Quantidade (Livro Básico) | Itens |
| :--- | :---: | :--- |
| **Legados (Core)** | **11** | Anuro, Draco, Elfe, Gnomo, Humani, Kishin, Sanguirs, Tatsunoko, Tôra, Urodelo, Walshie |
| **Legados (Universos Alt.)** | **5 + 1 Herança** | Herculens, Petalins, Jotuns, Nagas, Querubs + Herança Elfes do Crepúsculo *(módulo opcional no `DataRegistry`)* |
| **Maldições** | **4** | Aetherídeo, Górgon, Retornado, Sombrio |
| **Antecedentes** | **16** | Agente de Organização, Agouro, Aristocrata, Artista, Assistente Magitec, Caçador, Comerciante, Contrabandista, Cosmopolita, Detetive, Devedor, Erudito, Estudioso Feérico, Herói do Povo, Juramentado, Militar, Navegante, Procurado, Proletário, Viajante Intrépido *(20 no total — p. 122–128)* |
| **Classes** | **3** | Combatente, Especialista, Ocultista |
| **Trilhas** | **18** | **Especializadas (6):** Artesão de Guilda, Magitécnico, Malandro, Mestre das Feras, Protetor dos Ermos, Vendedor Ambulante · **Guerra (6):** Assassino, Cavaleiro Tóptero, Comandante, Guerreiro Koi, Mestre das Armas, Pugilista · **Místicas (6):** Alquimista, Devoto, Elementalista, Herdeiro Ancestral, Necromante, Pactuado |
| **Deusas & Bênçãos** | **Deusas + Bênçãos** | A Caridade, A Arquiteta, A Fúria, A Maré, A Morte, etc. (p. 209–217 — acoplado à Trilha Devoto e devoção narrativa) |
| **Equipamentos** | **Tabelas 3-3 a 3-18** | Armas Simples (13), Marciais (19), de Fogo (5), Regionais (9); Armaduras Leves (3), Pesadas (4), Escudos (2); Vestimentas (5 slots); Diversos, Poções, Engenhocas Magitec, Sinapses, Materiais Especiais, Sigilos |
| **Magias** | **90** | Truques (18), Camada Superficial (36), Camada Rasa (24), Camada Profunda (12) |
| **Condições & Descritores** | **Apêndices A & B** | Condições (p. 495–497) e Descritores oficiais (p. 498–514) |

---

## 5. Mapeamento do PDF Oficial 1.0 (`Ficha Skyfall RPG - Versão editável.pdf`)

O PDF oficial 1.0 (8 páginas, 1.576 campos AcroForm) possui nomes semânticos e alinha 100% com o Livro Básico 1.0. Abaixo está a estrutura validada por coordenadas `x, y`:

### 5.1. Página 1 — Ficha Principal (107 campos de texto/dropdown/checkbox + botões de estado `O`/`P`/`E`)
| Bloco Visual | Campos AcroForm no PDF 1.0 | Dado da `SkyfallSheet` |
| :--- | :--- | :--- |
| **Cabeçalho** | `CampoNome`, `CampoPronomes`, `CampoNível`, `CampoClasse`, `CampoLegado`, `CampoHerança`, `CampoAntecedente`, `CampoMaldicao`, `CampoJogadore` | Identidade e origens (campos `CampoNível`, `CampoClasse`, `CampoTrilha`, `CampoCatarse`, `PEAtual`, `PETotal` se propagam automaticamente nas páginas 3–8!) |
| **Atributos (6)** | `CampoFor`, `CampoDes`, `CampoCon`, `CampoInt`, `CampoSab`, `CampoCar` | Modificadores efetivos |
| **Proteções (6)** | Valores: `ProtFor`, `ProtDes`, `ProtCon`, `ProtInt`, `ProtSab`, `ProtCar`<br>Estados visuais (botões): `Prot{Attr} O` / `P` / `E` | Valor final + estado de proficiência |
| **Proficiência & Movimento** | `Prof`, `CampoIniciativa`, `CampoRD`, `CampoDesloc`, `CampoTamanho` | Bônus de proficiência, Iniciativa, RD física, Deslocamento, Tamanho |
| **Vitalidade & Recursos** | `CampoPVMax`, `CampoPVTemp`, `CampoPVAt`, `CampoDadosdeVidaTotais`, `CampoDadosdeVidaTipo`, `CampoDadosdeVidaUsados`, `CampoCatarse`, `PEAtual`, `PETotal` | PV, Dados de Vida, Catarse (0–5), PE |
| **Sombra (5) & Morte (3)** | Sombra: `Caixa de seleção 59`, `58`, `60`, `62`, `61`<br>Morte: `Caixa de seleção 63`, `64`, `65` | Pontos de Sombra gastos e falhas em Testes de Morte |
| **16 Perícias 1.0 + 3 Aptidões** | Pares `{Prefix}Out` / `{Prefix}Tot` + botões `{Prefix} O`/`P`/`E`: `Apre`, `Arca`, `Cult`, `Dout`, `Dipl`, `Furt`, `Inti`, `Intu`, `Medi`, `Magi`, `Mala`, `Mani`, `Natu`, `Perc`, `Prep`.<br>Aptidões: dropdowns `Apti3`/`Apti2`/`Apti1` + `AptiOut1..3` / `AptiTot1..3`. | **Atenção a 2 peculiaridades validadas por coordenadas no PDF original:**<br>1. Em **Percepção**, `PercTot` está na coluna `OUTRO` (`x=132`) e `PercOut` na coluna `TOTAL` (`x=157`) — inverter ao preencher!<br>2. Nas **Aptidões**, a linha 1 (`y=538`) usa dropdown `Apti3` com `AptiOut1`/`AptiTot1`, a linha 2 usa `Apti2` com `*2`, e a linha 3 usa `Apti1` com `*3`. |
| **Ataques (5 linhas)** | `Campo de texto 110..124` (3 colunas × 5 linhas: Nome, Ataque, Dano) | Armas equipadas / ataques principais |
| **Equipamentos, Moedas & Proficiências** | `Campo de texto 125` (Equipamentos Diversos), `Campo de texto 133` (`$P` Pilares), `Campo de texto 134` (`$T` Trocados), `Campo de texto 126` (Idiomas e Outras Proficiências) | Inventário resumido, moedas e proficiências/idiomas |
| **Caixas de Origem & Melancolia** | `Campo de texto 127` (Legado), `CampoMelancolia` + `Campo de texto 128` (Melancolia), `Campo de texto 130` (Herança), `Campo de texto 131` (Antecedente), `Campo de texto 132` (Maldição) | Resumo dos traços de cada origem |

### 5.2. Página 2 — Inventário, Volume e Fragmentos Arcanos
- **Cabeçalho:** `CampoNível 2`, `CampoClasse 2`, `CampoTrilha 2`, Volume de Carga (Atual / Limite), Fragmentos Arcanos (Atual / Limite).
- **24 Cards de Itens** (3×8): `ItemNome`, `ItemVol`, `ItemFrag`, `ItemDescritores`, `ItemDesc` (indices 0..23).

### 5.3. Páginas 3, 4 e 5 — Habilidades (27 Cards = 9 por página)
- Cada card possui: ícone de execução (botões alternáveis), `nome habilidade {N}`, dropdown de custo PE (`Caixa de combinação`), linha de Descritores e caixa de texto da descrição.
- **Páginas extras de overflow (`extraPages.ts`):** acionadas apenas se o personagem exceder 27 habilidades (raríssimo) ou 24 itens.

### 5.4. Páginas 6, 7 e 8 — Magias (27 Cards = 9 por página)
- **Cabeçalho de Conjuração:** `AtributoConj` (dropdown), `BonusConj` (bônus de ataque mágico).
- Cada um dos 27 cards possui: execução, nome, custo PE, 2 dropdowns (Camada / Tipo), Descritores, Alcance, Duração e Descrição completa.
- **Páginas extras seletivas:** personagens não-conjuradores podem optar por exportar **sem as páginas 6–8 em branco** (economizando papel na impressão!).
