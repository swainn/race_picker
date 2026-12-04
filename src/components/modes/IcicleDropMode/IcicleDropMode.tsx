import { useEffect, useState } from 'react';
import type { Entry } from '../../../types';
import type { ModeViewProps } from '../types';
import { icicleDropTheme } from '../themes';
import { getEntryImages, getPreferredEntryImage } from '../../../utils/entryImages';
import { IcicleDropGame, type IcicleWinnerDisplay } from './IcicleDropGame';
import './IcicleDropGame.css';

/**
 * Wrapper for Icicle Drop. Each round buries one participant under a falling
 * icicle, so this orders like Whac-a-Mole: register it with
 * `survivalOrder: true` and the first one buried lands in last place, while
 * the one nothing ever falls on finishes first.
 */
export function IcicleDropMode({
  entries,
  allEntries,
  eliminatedIds,
  isRacing,
  currentWinner,
  onWinner,
  onRaceComplete,
  onShowFinalStandings,
  onStartRace,
  onResetRace,
}: ModeViewProps) {
  const [winnerDisplay, setWinnerDisplay] = useState<IcicleWinnerDisplay | null>(null);

  useEffect(() => {
    if (eliminatedIds.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- synced from parent-driven prop transitions
      setWinnerDisplay(null);
    }
  }, [eliminatedIds.length]);

  useEffect(() => {
    if (isRacing) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- synced from parent-driven prop transitions
      setWinnerDisplay(null);
    }
  }, [isRacing]);

  // App auto-declares the last one standing — the one no icicle ever fell on.
  useEffect(() => {
    if (!currentWinner) return;
    if (winnerDisplay && winnerDisplay.name === currentWinner) return;
    const entry = allEntries.find((e) => e.name === currentWinner);
    if (!entry) return;
    const images = getEntryImages(entry);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- synced from parent-driven prop transitions
    setWinnerDisplay({
      name: entry.name,
      imageDataUrl: getPreferredEntryImage(entry),
      allImages: images.length > 0 ? images : undefined,
      isLastPlayer: true,
      // Survivor, so this is the only card in the mode that gets the gold.
      isChampion: true,
    });
  }, [currentWinner, winnerDisplay, allEntries]);

  useEffect(() => {
    if (currentWinner === null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- synced from parent-driven prop transitions
      setWinnerDisplay(null);
    }
  }, [currentWinner]);

  const handleWinner = (buried: Entry) => {
    const images = getEntryImages(buried);
    // A round can start with one participant left if the roster is edited
    // down mid-session. Nothing falls on them: they are the survivor and get
    // the gold card, not the iced one.
    const lone = entries.length === 1;
    setWinnerDisplay({
      name: buried.name,
      imageDataUrl: getPreferredEntryImage(buried),
      allImages: images.length > 0 ? images : undefined,
      isLastPlayer: lone,
      // Otherwise being buried is never a win, so never gold.
      isChampion: lone,
    });
    onWinner(buried);
  };

  return (
    <div className="icicle-drop-mode">
      <div className="race-controls">
        {entries.length >= 1 && (
          <button onClick={onStartRace} className="start-race-button">
            ☀️ Bring Out the Sun ({entries.length})
          </button>
        )}
        {eliminatedIds.length > 0 && (
          <button onClick={onResetRace} className="reset-race-button">
            🔄 Reset
          </button>
        )}
      </div>

      <IcicleDropGame
        theme={icicleDropTheme}
        entries={entries}
        allEntries={allEntries}
        onWinner={handleWinner}
        onRaceComplete={onRaceComplete}
        onShowFinalStandings={onShowFinalStandings}
        isRacing={isRacing}
        currentWinner={winnerDisplay}
      />
    </div>
  );
}
