import { useState } from 'react';
import { BottomNav, type PanelId } from './ui/BottomNav';
import { GameProvider } from './ui/GameProvider';
import { TopBar } from './ui/hud/TopBar';
import { EventModal } from './ui/screens/EventModal';
import { MarketPanel } from './ui/screens/MarketPanel';
import { MenuPanel } from './ui/screens/MenuPanel';
import { MorePanel } from './ui/screens/MorePanel';
import { RestaurantView } from './ui/screens/RestaurantView';
import { StaffPanel } from './ui/screens/StaffPanel';
import { UpgradesPanel } from './ui/screens/UpgradesPanel';

function GameShell() {
  const [panel, setPanel] = useState<PanelId | null>(null);
  const close = () => setPanel(null);

  return (
    <>
      <TopBar />
      <main className="relative flex flex-1 flex-col overflow-hidden">
        <RestaurantView />
      </main>
      <BottomNav active={panel} onSelect={(id) => setPanel((p) => (p === id ? null : id))} />

      {panel === 'menu' && <MenuPanel onClose={close} />}
      {panel === 'market' && <MarketPanel onClose={close} />}
      {panel === 'upgrades' && <UpgradesPanel onClose={close} />}
      {panel === 'staff' && <StaffPanel onClose={close} />}
      {panel === 'more' && <MorePanel onClose={close} />}

      <EventModal />
    </>
  );
}

export default function App() {
  return (
    <GameProvider>
      <GameShell />
    </GameProvider>
  );
}
