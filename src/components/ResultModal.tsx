import { Check, Coins, Plane, Star, Trophy } from 'lucide-react';
import { AIRPORTS } from '../game/airports';
import type { AirportStage, StageResult } from '../game/types';
import { BoardingPasses } from './BoardingPasses';
import { ConfettiCanvas } from './ConfettiCanvas';
import { CountryFlag } from './CountryFlag';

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
            <span className="ticket-header-left">
              Stage {airport.stage} of {AIRPORTS.length}
            </span>
            <span className="ticket-header-right" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <CountryFlag flag={airport.flag} size={16} title={airport.country} /> {airport.city}
            </span>
          </div>

          <div className="ticket-body">
            {result.won ? (
              <div className="star-row" style={{ marginBottom: 10, gap: 5 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={32}
                    fill={result.stars >= s ? '#ffbf21' : '#e0d8ee'}
                    color={result.stars >= s ? '#d98f00' : '#cfc6e0'}
                    strokeWidth={1.6}
                  />
                ))}
              </div>
            ) : (
              <div style={{ marginBottom: 12 }}>
                <BoardingPasses passesLeft={0} rippingIndex={null} size="lg" />
              </div>
            )}

            <h2 className="ticket-title">
              {result.won
                ? result.stars === 5
                  ? 'Masterful Luggage Rush management!'
                  : result.stars >= 4
                    ? 'Great Luggage Rush management!'
                    : 'You managed the luggages!'
                : 'All 3 boarding passes shredded!'}
            </h2>
            <p className="ticket-subtitle" style={{ marginBottom: 8 }}>
              {result.won
                ? result.newUnlock && nextAirport
                  ? `Unlocked ${nextAirport.city}! Every bag reached the right belt.`
                  : 'Every bag reached the right belt!'
                : 'Wrong bags hit the wrong belts. Ready to manage the next rush?'}
            </p>

            {/* Rewards chips */}
            <div className="reward-chip-row">
              <span className="reward-chip coins">
                <Coins size={14} /> +{result.coinsEarned} coins
              </span>
              {result.newRecord && (
                <span className="reward-chip record">
                  <Trophy size={13} /> New Record!
                </span>
              )}
            </div>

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

            {result.won && (
              <div className="star-checklist">
                <span className={result.breakdown.passesStars === 3 ? 'met' : ''}>
                  {result.breakdown.passesStars === 3 && <Check size={12} />} {result.breakdown.passesStars}/3 Passes
                </span>
                <span className={result.breakdown.scoreStar ? 'met' : ''}>
                  {result.breakdown.scoreStar && <Check size={12} />} {result.targetScore} pts
                </span>
                <span className={result.breakdown.chainStar ? 'met' : ''}>
                  {result.breakdown.chainStar && <Check size={12} />} ×{result.targetChain} chain
                </span>
              </div>
            )}

            <div className="ticket-divider" />

            {result.won && nextAirport ? (
              <button
                id="btn-next-airport"
                className="toy-btn toy-btn-primary"
                style={{ width: '100%' }}
                onClick={onNext}
              >
                <Plane size={19} />
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  Fly to <CountryFlag flag={nextAirport.flag} size={17} title={nextAirport.country} /> {nextAirport.city}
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

            {result.won ? (
              <div className="modal-btn-row">
                <button className="toy-btn toy-btn-soft" onClick={onRetry}>
                  Replay
                </button>
                <button className="toy-btn toy-btn-soft" onClick={onMap}>
                  Airport map
                </button>
              </div>
            ) : (
              <button
                id="btn-return-map"
                className="toy-btn toy-btn-soft"
                style={{ width: '100%', marginTop: 10 }}
                onClick={onHome}
              >
                Return to Airport Map
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
