import { useEffect, useRef, useState } from 'react';
import { audio } from '../audio/AudioManager';
import { Engine } from '../game/engine/Engine';
import { createInitialState } from '../game/state/initialState';
import { getStore, initStore } from '../game/state/store';
import { computeOffline, type OfflineResult } from '../game/systems/offline';
import { loadGame, saveGame } from '../game/save/saveSystem';
import { FxLayer } from './FxLayer';
import { OfflineModal } from './screens/OfflineModal';

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [offline, setOffline] = useState<OfflineResult | null>(null);
  const engineRef = useRef<Engine | null>(null);

  useEffect(() => {
    const loaded = loadGame() ?? createInitialState();
    const store = initStore(loaded);

    // Idle earnings before the loop starts.
    const result = computeOffline(store.getState());
    if (result) setOffline(result);

    audio.init(() => store.getState().settings.muted);

    const engine = new Engine(store, saveGame);
    engineRef.current = engine;
    engine.start();
    setReady(true);

    const onHidden = () => {
      if (document.visibilityState === 'hidden') saveGame(store.getState());
    };
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('beforeunload', onHidden);

    return () => {
      engine.stop();
      saveGame(store.getState());
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('beforeunload', onHidden);
    };
  }, []);

  if (!ready) {
    return (
      <div className="game-frame items-center justify-center">
        <div className="animate-pop text-5xl">🍕</div>
      </div>
    );
  }

  const settings = getStore().getState().settings;
  return (
    <div className={`game-frame ${settings.reducedMotion ? 'reduce-motion' : ''} ${settings.largeTap ? 'large-tap' : ''}`}>
      {children}
      <FxLayer />
      {offline && <OfflineModal result={offline} onClose={() => setOffline(null)} />}
    </div>
  );
}
