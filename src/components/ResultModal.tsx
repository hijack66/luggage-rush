import { Award, Check, Coins, Plane, Star, Trophy, Zap } from 'lucide-react';
import { AIRPORTS } from '../game/airports';
import type { TranslationPack } from '../game/i18n';
import type { AirportStage, StageResult } from '../game/types';
import { BoardingPasses } from './BoardingPasses';
import { ConfettiCanvas } from './ConfettiCanvas';
import { CountryFlag } from './CountryFlag';

interface ResultModalProps {
  airport: AirportStage;
  result: StageResult;
  t: TranslationPack;
  isRtl: boolean;
  onRetry: () => void;
  onNext: () => void;
  onHome: () => void;
  onMap: () => void;
}

export function ResultModal({
  airport,
  result,
  t,
  isRtl,
  onRetry,
  onNext,
  onHome,
  onMap,
}: ResultModalProps) {
  const isEndless = Boolean(result.isEndless || airport.isEndless);
  const hasNext = !isEndless && airport.stage < AIRPORTS.length;
  const nextAirport = hasNext ? AIRPORTS[airport.stage] : null;

  return (
    <>
      <ConfettiCanvas active={result.won || Boolean(result.rankedUpTo)} />
      <div className="modal-backdrop">
        <div className="ticket-card" dir={isRtl ? 'rtl' : 'ltr'}>
          <div
            className="ticket-header"
            style={{
              background: isEndless
                ? 'linear-gradient(135deg, #6366f1, #4f46e5)'
                : result.won
                  ? `linear-gradient(135deg, ${airport.theme.bgTop}, ${airport.theme.accent})`
                  : 'linear-gradient(135deg, #ef2c56, #b91c40)',
            }}
          >
            <span className="ticket-header-left">
              {isEndless ? t.endlessRush.toUpperCase() : `${t.stageOf} ${airport.stage} / ${AIRPORTS.length}`}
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
              {isEndless
                ? t.endlessComplete
                : result.won
                  ? result.stars === 5
                    ? t.win5
                    : result.stars >= 4
                      ? t.win4
                      : t.win3
                  : t.loseTitle}
            </h2>
            <p className="ticket-subtitle" style={{ marginBottom: 8 }}>
              {isEndless
                ? `${result.correct} ${t.bagsLabel} · ${t.bestChain}: ×${result.bestChain}`
                : result.won
                  ? result.newUnlock && nextAirport
                    ? `${t.unlockedCity} ${nextAirport.city}! ${t.everyBagRight}`
                    : t.everyBagRight
                  : t.loseCopy}
            </p>

            {/* Rewards chips */}
            <div className="reward-chip-row">
              <span className="reward-chip coins">
                <Coins size={14} /> +{result.coinsEarned} {t.coins}
              </span>
              <span className="reward-chip xp">
                <Zap size={13} /> +{result.xpEarned} {t.xpLabel}
              </span>
              {result.newRecord && (
                <span className="reward-chip record">
                  <Trophy size={13} /> {t.newRecord}
                </span>
              )}
              {result.rankedUpTo && (
                <span className="reward-chip rankup">
                  <Award size={13} /> {t.rankedUp} {result.rankedUpTo}
                </span>
              )}
            </div>

            <div className="stats-grid">
              <div className="stat-tile">
                <span className="stat-value">{result.score}</span>
                <span className="stat-label">{t.score}</span>
              </div>
              <div className="stat-tile">
                <span className="stat-value">
                  {isEndless ? result.correct : `${result.correct}/${result.total}`}
                </span>
                <span className="stat-label">{t.correct}</span>
              </div>
              <div className="stat-tile">
                <span className="stat-value">×{result.bestChain}</span>
                <span className="stat-label">{t.bestChain}</span>
              </div>
            </div>

            {result.won && !isEndless && (
              <div className="star-checklist">
                <span className={result.breakdown.passesStars === 3 ? 'met' : ''}>
                  {result.breakdown.passesStars === 3 && <Check size={12} />} {result.breakdown.passesStars}/3
                </span>
                <span className={result.breakdown.scoreStar ? 'met' : ''}>
                  {result.breakdown.scoreStar && <Check size={12} />} {result.targetScore}
                </span>
                <span className={result.breakdown.chainStar ? 'met' : ''}>
                  {result.breakdown.chainStar && <Check size={12} />} ×{result.targetChain}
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
                  {t.nextAirport} <CountryFlag flag={nextAirport.flag} size={17} title={nextAirport.country} /> {nextAirport.city}
                </span>
              </button>
            ) : (
              <button
                id="btn-try-again"
                className="toy-btn toy-btn-primary"
                style={{ width: '100%' }}
                onClick={onRetry}
              >
                {result.won ? t.playAgain : t.tryAgain}
              </button>
            )}

            {result.won && !isEndless ? (
              <div className="modal-btn-row">
                <button className="toy-btn toy-btn-soft" onClick={onRetry}>
                  {t.replay}
                </button>
                <button className="toy-btn toy-btn-soft" onClick={onMap}>
                  {t.airportMap}
                </button>
              </div>
            ) : (
              <button
                id="btn-return-map"
                className="toy-btn toy-btn-soft"
                style={{ width: '100%', marginTop: 10 }}
                onClick={onHome}
              >
                {t.returnToMap}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
