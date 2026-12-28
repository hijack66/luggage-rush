import { Plane, Star } from 'lucide-react';
import { AIRPORTS } from '../game/airports';
import type { AirportStage, StageResult } from '../game/types';
import { BoardingPasses } from './BoardingPasses';
import { ConfettiCanvas } from './ConfettiCanvas';

interface ResultModalProps {
  airport: AirportStage;
  result: StageResult;
  onRetry: () => void;
  onNext: () => void;
  onHome: () => void;
  onMap: () => void;
}

export function ResultModal({
  airport,
  result,
  onRetry,
  onNext,
  onHome,
  onMap,
}: ResultModalProps) {
  const hasNext = airport.stage < AIRPORTS.length;
  const nextAirport = hasNext ? AIRPORTS[airport.stage] : null;

  return (
    <>
      <ConfettiCanvas active={result.won} />
      <div className="modal-backdrop">
        <div className="ticket-card">
          <div
            className="ticket-header"
            style={{
              background: result.won
                ? `linear-gradient(135deg, ${airport.theme.bgTop}, ${airport.theme.accent})`
                : 'linear-gradient(135deg, #ef2c56, #b91c40)',
            }}
          >
            <span className="ticket-header-left">Stage {airport.stage} of 12</span>
            <span className="ticket-header-right">
              {airport.flag} {airport.city}
            </span>
          </div>

          <div className="ticket-body">
            {result.won ? (
              <div className="star-row" style={{ marginBottom: 12 }}>
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    size={42}
                    fill={result.stars >= s ? '#ffbf21' : '#e0d8ee'}
                    color={result.stars >= s ? '#d98f00' : '#cfc6e0'}
                    strokeWidth={1.6}
                  />
                ))}
              </div>
            ) : (
              <div style={{ marginBottom: 14 }}>
                <BoardingPasses passesLeft={0} rippingIndex={null} size="lg" />
              </div>
            )}

            <h2 className="ticket-title">
              {result.won
                ? result.stars === 3
                  ? 'Perfect flight!'
                  : 'Stage cleared!'
                : 'All 3 boarding passes shredded!'}
            </h2>
            <p className="ticket-subtitle">
              {result.won
                ? result.newUnlock && nextAirport
                  ? `Unlocked ${nextAirport.flag} ${nextAirport.city}!`
                  : 'Every passenger is happy.'
                : 'Wrong bags hit the wrong belts. Ready for another run?'}
            </p>

            <div className="stats-grid">
              <div className="stat-tile">
                <span className="stat-value">{result.score}</span>
                <span className="stat-label">Score</span>
              </div>
              <div className="stat-tile">
                <span className="stat-value">
                  {result.correct}/{result.total}
                </span>
                <span className="stat-label">Correct</span>
              </div>
              <div className="stat-tile">
                <span className="stat-value">×{result.bestChain}</span>
                <span className="stat-label">Best chain</span>
              </div>
            </div>

            <div className="ticket-divider" />

            {result.won && nextAirport ? (
              <button
                id="btn-next-airport"
                className="toy-btn toy-btn-primary"
                style={{ width: '100%' }}
                onClick={onNext}
              >
                <Plane size={19} />
                <span>
                  Fly to {nextAirport.flag} {nextAirport.city}
                </span>
              </button>
            ) : (
              <button
                id="btn-try-again"
                className="toy-btn toy-btn-primary"
                style={{ width: '100%' }}
                onClick={onRetry}
              >
                {result.won ? 'Play again' : 'Try again'}
              </button>
            )}

            <div className="modal-btn-row">
              <button className="toy-btn toy-btn-soft" onClick={result.won ? onRetry : onHome}>
                {result.won ? 'Replay' : 'Home'}
              </button>
              <button className="toy-btn toy-btn-soft" onClick={onMap}>
                Airport map
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
