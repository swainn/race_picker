import { useEffect, useState } from 'react';
import type { Entry } from '../../../types';
import type { ModeViewProps } from '../types';
import { snowballFightTheme } from '../themes';
import { getEntryImages, getPreferredEntryImage } from '../../../utils/entryImages';
import { SnowballFightGame, type SnowballWinnerDisplay } from './SnowballFightGame';
import './SnowballFightGame.css';

/**
 * Wrapper for Snowball Fight. Each volley ends with one participant buried
 * and *out*, so this orders like Turkey Escape rather than Racing: register it
 * with `survivalOrder: true` and the first kid buried lands in last place,
 * while the one never hit — the last one standing — finishes first.
 */
export function SnowballFightMode({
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
  const [winnerDisplay, setWinnerDisplay] = useState<SnowballWinnerDisplay | null>(null);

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

  // App auto-declares the last kid standing — the one who was never hit.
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
      // Survivor, so this card gets the gold.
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
    // A round can start with one kid left if the roster is edited down
    // mid-round. Nobody else is in the park, so that kid is the survivor and
    // gets the gold card, not the buried one.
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
    <div className="snowball-fight-mode">
      <div className="race-controls">
        {entries.length >= 1 && (
          <button onClick={onStartRace} className="start-race-button">
            ❄️ Start the Fight ({entries.length})
          </button>
        )}
        {eliminatedIds.length > 0 && (
          <button onClick={onResetRace} className="reset-race-button">
            🔄 Reset
          </button>
        )}
      </div>

      <SnowballFightGame
        theme={snowballFightTheme}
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
