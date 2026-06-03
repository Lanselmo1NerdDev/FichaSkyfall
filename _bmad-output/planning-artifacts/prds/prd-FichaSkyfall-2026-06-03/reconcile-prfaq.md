# Input Reconciliation — PRFAQ vs PRD

## Source: prfaq-FichaSkyfall.md + prfaq-FichaSkyfall-distillate.md

### Coverage Assessment

| PRFAQ Element | PRD Coverage | Notes |
|--------------|-------------|-------|
| Proposta de valor ("D&D Beyond para Skyfall") | ✅ §1 Vision | Capturado fielmente. |
| Personas (Mestre, Jogador Iniciante, Veterano) | ✅ §2 JTBD + UJs | Expandido em UJs nomeadas (Rodrigo, Marina, Caio). |
| Wizard de criação linear | ✅ §4.4 | Todos os passos detalhados como FRs. |
| Multiclasse | ✅ FR-13, FR-21 | Incluído no MVP com pré-requisitos. |
| Magias detalhadas | ✅ FR-17 | Incluído como FR. |
| Campanhas + convite por link | ✅ §4.2, §4.3 | Detalhado com FRs. |
| Edição livre pós-wizard | ✅ FR-24 | Explícito. Mestre + jogador dono. |
| Exportação PDF | ✅ §4.7 | FR-26. |
| Mobile-first | ✅ §8.2, §9 | NFR transversal. |
| Cálculos automáticos tempo real | ✅ §4.5 | Motor de regras com FRs. |
| Dados de regras no banco | ✅ FR-22 | Erratas = UPDATE, não código. |
| Supabase/PostgreSQL | ✅ §9 | Decisão técnica preservada. |
| React/TypeScript | ✅ §9 | Decisão técnica preservada. |
| Riscos (CapyCat, bus factor, IP) | ✅ §10 | Todos os riscos do PRFAQ capturados. |
| Estratégia de adoção (Discord CapyCat) | ⚠️ Parcial | Mencionado em §10 (R-1 mitigação). Não tem seção dedicada — correto, pois go-to-market não é matéria de PRD. |
| Equipe e timeline | ⚠️ Parcial | Capturado indiretamente em §10 (R-3). Não é matéria de PRD detalhado. |
| Homebrew fora do MVP | ✅ §6.2 | Explícito como non-goal. |
| Importação fora do MVP | ✅ §6.2 | Explícito como non-goal. |
| Cosméticos futuros | ✅ §6.2, addendum | Mencionado como visão futura. |
| Agente IA descartado | ✅ §6.2 | Explícito como out of scope. |

### Gaps Identified

1. **Tone/Visual feel from PRFAQ:** O PRFAQ menciona citações emocionais ("entendi melhor as regras só de passar pelo wizard") e comparação com D&D Beyond. O PRD captura a UJ de Marina com sentimento similar, mas o *tom emocional* do produto (fantasia trágica, Opath) pode ser perdido na tradução para FRs. → **Capturado no addendum** (notas sobre Skyfall RPG, paleta dark/atmospheric). UX spec downstream deve trabalhar isso.

2. **Perguntas em aberto do distillate:** 5 perguntas listadas no distillate. Status:
   - Fluxo de autenticação → Resolvido como ASSUMPTION (A-1, A-2)
   - Convite por link → Resolvido como FR (FR-8, FR-9) + addendum técnico
   - Granularidade de permissões → Resolvido como FR (FR-7, FR-24) + NFR (§8.3 RLS)
   - Restrições do mestre → Resolvido como FR (FR-5) com ASSUMPTION (A-5)
   - Level up → Resolvido como Out of Scope (§6.2) com NOTE FOR PM

**Verdict: Coverage is comprehensive. No material gaps found.**
