import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Copy,
  FilePlus2,
  ScrollText,
  Search,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import { useSheetsStore } from '@/store/useSheetsStore';
import type { ClassId } from '@/types';
import {
  ShatteredBadge,
  SkyfallSectionHeader,
} from '@/components/ui/SkyfallOrnaments';

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function MySheetsPage() {
  const { listSheets, duplicateSheet, deleteSheet } = useSheetsStore();
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const sheets = listSheets();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sheets;
    return sheets.filter((sheet) => {
      const legacy = dataRegistry.getLegacyById(sheet.legacyId)?.name ?? '';
      const bg = dataRegistry.getBackgroundById(sheet.backgroundId)?.name ?? '';
      const paths = sheet.pathIds
        .map((pid) => dataRegistry.getPathById(pid)?.name ?? '')
        .join(' ');
      const haystack = [
        sheet.name,
        sheet.playerName ?? '',
        legacy,
        bg,
        paths,
        Object.keys(sheet.computed.classLevelsMap).join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [sheets, query]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <SkyfallSectionHeader
          eyebrow="Arquivo de Personagens"
          title="Minhas Fichas"
          action={
            <Link
              to="/criar"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-primary hover:brightness-110 text-primary-foreground text-xs sm:text-sm font-display uppercase tracking-wider font-bold shadow transition"
            >
              <FilePlus2 className="w-4 h-4" />
              Nova Ficha
            </Link>
          }
        />
        <p className="text-sm text-muted">
          {sheets.length === 0
            ? 'Nenhuma ficha salva localmente ainda.'
            : `${sheets.length} ${sheets.length === 1 ? 'personagem salva' : 'personagens salvas'} neste dispositivo.`}
        </p>
      </header>

      {sheets.length > 0 && (
        <div className="relative">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, jogador, legado, classe ou trilha..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-border bg-surface text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-accent"
          />
        </div>
      )}

      {sheets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-surface-elevated border border-border mx-auto flex items-center justify-center text-accent">
            <ScrollText className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold">
              Sua jornada em Opath começa aqui
            </h2>
            <p className="text-sm text-muted max-w-md mx-auto">
              Crie sua primeira ficha guiada pelas regras oficiais de Skyfall RPG 1.0.
              Todos os cálculos de Proteções, PV, PE e perícias são automatizados.
            </p>
          </div>
          <Link
            to="/criar"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition"
          >
            <FilePlus2 className="w-4 h-4" />
            Criar Primeira Ficha
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface p-8 text-center text-sm text-muted">
          Nenhuma ficha encontrada para &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((sheet) => {
            const legacy = dataRegistry.getLegacyById(sheet.legacyId);
            const heritage = legacy?.heritages.find(
              (h) => h.id === sheet.heritageId
            );
            const curse = sheet.curseId
              ? dataRegistry.getCurseById(sheet.curseId)
              : undefined;
            const pathNames = sheet.pathIds
              .map((pid) => dataRegistry.getPathById(pid)?.name)
              .filter(Boolean);
            const classLabel = (
              Object.entries(sheet.computed.classLevelsMap) as Array<
                [ClassId, number]
              >
            )
              .filter(([, lv]) => lv > 0)
              .map(([cid, lv]) => {
                const def = dataRegistry.getClassById(cid);
                return `${def?.name ?? cid} ${lv}`;
              })
              .join(' / ');

            const isConfirming = confirmDeleteId === sheet.id;

            return (
              <article
                key={sheet.id}
                className="skyfall-card rounded-xl hover:border-primary dark:hover:border-accent transition flex flex-col justify-between overflow-hidden"
              >
                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        to={`/ficha/${sheet.id}`}
                        className="font-display font-bold text-lg text-foreground hover:text-primary dark:hover:text-accent transition block truncate"
                      >
                        {sheet.name}
                      </Link>
                      {sheet.playerName && (
                        <p className="text-[11px] text-muted truncate">
                          Jogador: {sheet.playerName}
                        </p>
                      )}
                    </div>
                    <ShatteredBadge className="w-9 h-10 text-xs">
                      {sheet.level}
                    </ShatteredBadge>
                  </div>

                  <div className="space-y-1 text-xs">
                    <p className="text-foreground/90 font-medium">
                      {classLabel}
                      {pathNames.length > 0 && (
                        <span className="text-muted font-normal">
                          {' '}
                          · {pathNames.join(', ')}
                        </span>
                      )}
                    </p>
                    <p className="text-muted">
                      {legacy?.name ?? sheet.legacyId}
                      {heritage ? ` — ${heritage.name}` : ''}
                    </p>
                    {curse && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-danger/15 text-danger border border-danger/30 text-[11px] font-medium">
                        Maldição: {curse.name}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="rounded-md bg-surface-elevated border border-border px-2.5 py-1.5 text-center">
                      <div className="text-[10px] uppercase text-muted">PV</div>
                      <div className="text-xs font-bold text-foreground">
                        {sheet.session.currentHp}/{sheet.computed.maxHp}
                      </div>
                    </div>
                    <div className="rounded-md bg-surface-elevated border border-border px-2.5 py-1.5 text-center">
                      <div className="text-[10px] uppercase text-muted flex items-center justify-center gap-0.5">
                        <Sparkles className="w-2.5 h-2.5 text-accent" /> PE
                      </div>
                      <div className="text-xs font-bold text-foreground">
                        {sheet.session.currentEp}/{sheet.computed.maxEp}
                      </div>
                    </div>
                    <div className="rounded-md bg-surface-elevated border border-border px-2.5 py-1.5 text-center">
                      <div className="text-[10px] uppercase text-muted flex items-center justify-center gap-0.5">
                        <Shield className="w-2.5 h-2.5 text-accent" /> RD
                      </div>
                      <div className="text-xs font-bold text-foreground">
                        {sheet.computed.physicalDamageReduction}
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-muted">
                    Atualizada em {formatRelativeDate(sheet.updatedAt)}
                  </p>
                </div>

                <div className="px-4 py-2.5 bg-surface-elevated border-t border-border flex items-center justify-between gap-2">
                  <Link
                    to={`/ficha/${sheet.id}`}
                    className="px-3 py-1.5 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold transition"
                  >
                    Abrir Ficha
                  </Link>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        void duplicateSheet(sheet.id).catch(() => {});
                      }}
                      title="Duplicar ficha"
                      className="p-1.5 rounded-md border border-border bg-surface hover:border-accent text-muted hover:text-foreground transition cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    {isConfirming ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            deleteSheet(sheet.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2 py-1 rounded bg-danger text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Excluir
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded border border-border text-[11px] text-muted cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(sheet.id)}
                        title="Excluir ficha"
                        className="p-1.5 rounded-md border border-border bg-surface hover:border-danger text-muted hover:text-danger transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
