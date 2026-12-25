# FichaSkyfall — Roll20 Bridge (Extensão MV3)

Extensão de navegador (Manifest V3 — Chrome, Edge, Brave, Opera e Firefox) que conecta o **FichaSkyfall** à **ficha oficial de Skyfall RPG (CapyCat Games)** no **Roll20**, funcionando em contas **Free** e **Pro**.

## O que ela faz

1. **Rolagens com Dados 3D no Roll20 (padrão estilo Beyond20):**
   - Calcula modificadores, Efeitos Ativos, Vantagem/Desvantagem (`2d20kh1`/`3d20kh1`) e `Ampliar X+` no FichaSkyfall e envia a fórmula ao chat do Roll20 usando os **Roll Templates oficiais da CapyCat** (`atkdmg`, `skillroll`, `actspell`, `characteristic`) com **Dados 3D nativos** e suporte a `&{tracker}` na Iniciativa.
   - Também oferece o **Modo Espelho** caso queira rolar na bandeja do FichaSkyfall e apenas espelhar o resultado.
2. **Sincronização das 3 Barras do Token (com toggles individuais):**
   - **Barra 1 (`pvatuais`):** `PV Atual + PV Temporário / PV Máximo` (ex.: `12 / 10`), mantendo `pontosdevida` e `pvtemporario` atualizados na ficha.
   - **Barra 2 (`character_enfase_atual`):** `PE Atual + PE Temporário / PE Máximo` (ex.: `12 / 10`), mantendo `character_enfase_final` e `character_enfase_temporaria`.
   - **Barra 3 (`pontos_de_sombra`):** `5..0 / 5` restantes no Token (começa em `5/5` e diminui conforme usa) **e** os 5 checkboxes oficiais `shadowcheck_um`..`shadowcheck_cinco` marcados conforme gastos na ficha.
   - **Bidirecional (opcional):** alterações feitas pelo Mestre direto nas barras do Token no Roll20 voltam automaticamente para o FichaSkyfall.
3. **Exportação Completa de Ficha para o Mestre (fallback Mobile / 1 aba):**
   - Ao abrir qualquer ficha da campanha (ou pela aba *Personagens* da campanha), o Mestre pode criar ou atualizar a ficha oficial da CapyCat diretamente no Journal do Roll20 com **Merge Seguro** (preservando PV/PE/Sombra/Catarse/moedas da sessão).

## Instalação rápida (Modo Desenvolvedor)

1. Abra `chrome://extensions` (Chrome/Brave) ou `edge://extensions` (Edge).
2. Ative o **Modo do desenvolvedor** no canto superior direito.
3. Clique em **Carregar sem compactação** (*Load unpacked*).
4. Selecione a pasta **`roll20-extension`** deste repositório.
5. Abra sua mesa do Roll20 (`https://app.roll20.net/editor/`) em uma aba e o **FichaSkyfall** em outra.
6. No FichaSkyfall, o botão **Roll20** no topo da ficha acenderá em verde!

## Configuração das 3 Barras do Token no Roll20

Nas configurações do Token do personagem no Roll20 (*Representa o Personagem* selecionado):
- **Barra 1:** `pvatuais` (PV + PV Temporários)
- **Barra 2:** `character_enfase_atual` (PE + PE Temporários)
- **Barra 3:** `pontos_de_sombra` (Pontos de Sombra `5/5`, diminuindo conforme usa)
