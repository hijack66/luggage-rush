import { Award, Check, Coins, Stamp, X } from 'lucide-react';
import { AIRPORTS } from '../game/airports';
import type { TranslationPack } from '../game/i18n';
import { getMissionTitle, getRankInfo } from '../game/missions';
import type { MissionSlot, StageRecord } from '../game/types';
import { CountryFlag } from './CountryFlag';

interface MissionsModalProps {
  xp: number;
  missions: MissionSlot[];
  stageRecords: Record<string, StageRecord>;
  t: TranslationPack;
  isRtl: boolean;
  onClaimMission: (missionId: string) => void;
  onClose: () => void;
}

export function MissionsModal({
  xp,
  missions,
  stageRecords,
  t,
  isRtl,
  onClaimMission,
  onClose,
}: MissionsModalProps) {
  const rank = getRankInfo(xp);
  const stampedCount = AIRPORTS.filter((ap) => (stageRecords[ap.id]?.stars ?? 0) >= 1).length;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="ticket-card missions-modal-card"
        dir={isRtl ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="ticket-header"
          style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}
        >
          <span className="ticket-header-left" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Award size={17} /> {t.missions}
          </span>
          <button
            id="btn-close-missions"
            className="modal-close-icon"
            onClick={onClose}
            aria-label={t.done}
          >
            <X size={18} />
          </button>
        </div>

        <div className="ticket-body missions-body">
          {/* Dispatcher Rank & XP bar */}
          <div className="rank-banner">
            <div className="rank-top-row">
              <div className="rank-title-wrap">
                <span className="rank-kicker">{t.dispatcherRank}</span>
                <strong className="rank-title">{rank.title}</strong>
              </div>
              <span className="rank-xp-label">
                {rank.isMax ? `${rank.currentXp} ${t.xpLabel} MAX` : `${rank.currentXp} / ${rank.nextXp} ${t.xpLabel}`}
              </span>
            </div>
            <div className="xp-bar">
              <div
                className="xp-bar-fill"
                style={{ width: `${Math.round(rank.progress * 100)}%` }}
              />
            </div>
          </div>

          {/* Active Rotating Missions */}
          <div className="missions-list">
            {missions.map((m) => {
              const ready = !m.claimed && m.progress >= m.target;
              const pct = Math.min(100, Math.round((m.progress / Math.max(1, m.target)) * 100));
              return (
                <div key={m.id} className={`mission-row ${ready ? 'ready' : ''}`}>
                  <div className="mission-info">
                    <div className="mission-title">{getMissionTitle(m)}</div>
                    <div className="mission-bar-wrap">
                      <div className="mission-bar">
                        <div className="mission-bar-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="mission-count">
                        {m.progress}/{m.target}
                      </span>
                    </div>
                  </div>
                  <button
                    id={`btn-claim-${m.id}`}
                    className={`claim-btn ${ready ? 'can-claim' : ''}`}
                    disabled={!ready}
                    onClick={() => onClaimMission(m.id)}
                  >
                    {m.claimed ? (
                      <>
                        <Check size={13} /> {t.claimed}
                      </>
                    ) : ready ? (
                      <>
                        <Coins size={13} /> {t.claim} +{m.reward}
                      </>
                    ) : (
                      <>
                        <Coins size={12} /> +{m.reward}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* 30-Country Passport Stamps */}
          <div className="passport-section">
            <div className="passport-header">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Stamp size={15} /> {t.passportStamps}
              </span>
              <strong>
                {stampedCount}/{AIRPORTS.length}
              </strong>
            </div>
            <div className="passport-grid" dir="ltr">
              {AIRPORTS.map((ap) => {
                const stars = stageRecords[ap.id]?.stars ?? 0;
                const earned = stars >= 1;
                return (
                  <div
                    key={ap.id}
                    className={`passport-stamp ${earned ? 'earned' : ''}`}
                    title={`${ap.city}, ${ap.country}${earned ? ` (${stars}★)` : ''}`}
                  >
                    <CountryFlag flag={ap.flag} size={22} title={ap.country} />
                    <span className="passport-city">{ap.city.slice(0, 6)}</span>
                    {earned && <span className="passport-star">{stars}★</span>}
                  </div>
                );
              })}
            </div>
          </div>

          <button
            className="toy-btn toy-btn-soft"
            style={{ width: '100%', marginTop: 12, padding: '11px 16px' }}
            onClick={onClose}
          >
            {t.done}
          </button>
        </div>
      </div>
    </div>
  );
}
