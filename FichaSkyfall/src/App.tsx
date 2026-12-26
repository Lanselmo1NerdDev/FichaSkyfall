import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { useAuthStore } from '@/store/useAuthStore';
import { useEntitlementsStore } from '@/store/useEntitlementsStore';
import { useSheetsStore } from '@/store/useSheetsStore';

const HomePage = lazy(() =>
  import('@/pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const MySheetsPage = lazy(() =>
  import('@/pages/MySheetsPage').then((m) => ({ default: m.MySheetsPage }))
);
const WizardPage = lazy(() =>
  import('@/pages/WizardPage').then((m) => ({ default: m.WizardPage }))
);
const SheetPage = lazy(() =>
  import('@/pages/SheetPage').then((m) => ({ default: m.SheetPage }))
);
const EncyclopediaPage = lazy(() =>
  import('@/pages/EncyclopediaPage').then((m) => ({
    default: m.EncyclopediaPage,
  }))
);
const CampaignsPage = lazy(() =>
  import('@/pages/CampaignsPage').then((m) => ({ default: m.CampaignsPage }))
);
const CampaignDetailPage = lazy(() =>
  import('@/pages/CampaignDetailPage').then((m) => ({
    default: m.CampaignDetailPage,
  }))
);
const JoinCampaignPage = lazy(() =>
  import('@/pages/JoinCampaignPage').then((m) => ({
    default: m.JoinCampaignPage,
  }))
);
const MapPage = lazy(() =>
  import('@/pages/MapPage').then((m) => ({ default: m.MapPage }))
);
const CampaignMapPage = lazy(() =>
  import('@/pages/CampaignMapPage').then((m) => ({
    default: m.CampaignMapPage,
  }))
);

function PageFallback() {
  return (
    <div className="py-20 text-center text-sm text-muted">
      Carregando...
    </div>
  );
}

export default function App() {
  const initAuth = useAuthStore((s) => s.initAuth);
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const loadEntitlements = useEntitlementsStore((s) => s.loadEntitlements);
  const clearEntitlements = useEntitlementsStore((s) => s.clearEntitlements);
  const rehydrateAllSheets = useSheetsStore((s) => s.rehydrateAllSheets);

  useEffect(() => {
    void initAuth();
    void rehydrateAllSheets();
  }, [initAuth, rehydrateAllSheets]);

  useEffect(() => {
    if (userId) {
      void loadEntitlements();
    } else {
      clearEntitlements();
    }
  }, [userId, loadEntitlements, clearEntitlements]);

  return (
    <AppShell>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/fichas" element={<MySheetsPage />} />
          <Route path="/criar" element={<WizardPage />} />
          <Route path="/ficha/:id" element={<SheetPage />} />
          <Route path="/enciclopedia" element={<EncyclopediaPage />} />
          <Route path="/mapa" element={<MapPage />} />
          <Route path="/campanhas" element={<CampaignsPage />} />
          <Route path="/campanhas/:id" element={<CampaignDetailPage />} />
          <Route path="/campanhas/:id/mapa" element={<CampaignMapPage />} />
          <Route path="/join/:token" element={<JoinCampaignPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
}
