import { InteractiveAtlasView } from '@/components/map';

export function MapPage() {
  return (
    <div className="w-full h-[calc(100vh-4.1rem-4rem)] md:h-[calc(100vh-4.1rem)]">
      <InteractiveAtlasView
        mode="atlas"
        heightClassName="h-full rounded-none border-0 shadow-none"
      />
    </div>
  );
}
