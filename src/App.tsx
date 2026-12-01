import { useCallback, useEffect, useRef, useState } from 'react';
import { useAdvent, useTestAccess } from './hooks/useAdvent';
import { useMediaQuery } from './hooks/useMediaQuery';
import { celebrate, originFromClient } from './lib/celebrate';
import { clampDay, lockedMessage } from './lib/dates';
import { DesktopView } from './components/DesktopView';
import { MobileView } from './components/MobileView';
import { GiftModal } from './components/GiftModal';
import { TestPanel } from './components/TestPanel';
import { Toast, type ToastData } from './components/Toast';
import { Snowfall } from './components/Snowfall';
import { StickerFlight } from './components/Sticker';
import { stickerFor } from './data/gifts';
import { playFor, stopMusic } from './lib/music';

/** Délai entre le début de l'ouverture des volets et l'apparition du mot doux. */
const REVEAL_DELAY = 800;

export default function App() {
  const advent = useAdvent();
  const testAccess = useTestAccess();
  const isMobile = useMediaQuery('(max-width: 767px)');

  const [modalDay, setModalDay] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [shake, setShake] = useState<{ day: number; nonce: number } | null>(null);
  const [flight, setFlight] = useState<{ day: number; x: number; y: number } | null>(null);
  const [focusDay, setFocusDay] = useState(() => clampDay(advent.currentDay || 1));

  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Sur mobile, on se recentre sur « aujourd'hui » quand la date (réelle ou simulée) change.
  useEffect(() => {
    setFocusDay(clampDay(advent.currentDay || 1));
  }, [advent.currentDay]);

  const showToast = useCallback((text: string) => {
    const id = Date.now();
    setToast({ id, text });
    window.setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 3000);
  }, []);

  /** Clic sur un coffret (grille, coffret mobile, bouton, navigation de la modale). */
  const handleSelect = useCallback(
    (day: number, clientOrigin?: { x: number; y: number }) => {
      if (!advent.isUnlocked(day)) {
        setShake({ day, nonce: Date.now() });
        showToast(lockedMessage(day));
        return;
      }
      playFor(day); // lancé directement dans le clic, sinon les téléphones bloquent le son
      if (advent.isOpened(day)) {
        setModalDay(day);
        return;
      }
      advent.markOpened(day); // déclenche l'animation des volets
      const origin = clientOrigin ? originFromClient(clientOrigin.x, clientOrigin.y) : { x: 0.5, y: 0.45 };
      later(() => celebrate(origin), 380);
      if (stickerFor(day)) {
        // le sticker jaillit du coffret, puis se pose dans la carte
        const p = clientOrigin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        later(() => setFlight({ day, ...p }), 450);
        later(() => {
          setFlight(null);
          setModalDay(day);
        }, REVEAL_DELAY + 1100);
      } else {
        later(() => setModalDay(day), REVEAL_DELAY);
      }
    },
    [advent, showToast],
  );

  const navigateFromModal = useCallback(
    (day: number) => {
      setFocusDay(day);
      playFor(day);
      if (advent.isOpened(day)) {
        setModalDay(day);
      } else {
        setModalDay(null);
        later(() => handleSelect(day), 260);
      }
    },
    [advent, handleSelect],
  );

  return (
    <>
      <Snowfall density={isMobile ? 70 : 140} />
      {isMobile ? (
        <MobileView
          advent={advent}
          day={focusDay}
          onDayChange={setFocusDay}
          shake={shake}
          onSelect={handleSelect}
        />
      ) : (
        <DesktopView advent={advent} shake={shake} onSelect={handleSelect} />
      )}

      <GiftModal
        day={modalDay}
        canGoTo={advent.isUnlocked}
        onClose={() => {
          setModalDay(null);
          stopMusic();
        }}
        onNavigate={navigateFromModal}
      />
      <StickerFlight flight={flight} />
      <Toast toast={toast} />
      {testAccess && <TestPanel advent={advent} />}
    </>
  );
}
