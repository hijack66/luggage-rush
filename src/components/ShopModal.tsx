import { Check, Coins, Lock } from 'lucide-react';
import { LUGGAGE_SKINS } from '../game/skins';

interface ShopModalProps {
  coins: number;
  unlockedSkins: string[];
  equippedSkin: string;
  onBuyOrEquip: (skinId: string) => void;
  onClose: () => void;
}

export function ShopModal({
  coins,
  unlockedSkins,
  equippedSkin,
  onBuyOrEquip,
  onClose,
}: ShopModalProps) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="ticket-card" onClick={(e) => e.stopPropagation()}>
        <div
          className="ticket-header"
          style={{ background: 'linear-gradient(135deg, #f59e0b, #ef2c56)' }}
        >
          <span className="ticket-header-left">Luggage Shop</span>
          <span className="ticket-header-right" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Coins size={18} />
            {coins}
          </span>
        </div>

        <div className="ticket-body">
          <p className="ticket-copy" style={{ marginBottom: 12 }}>
            Spend Airport Coins earned on flights to style every suitcase, pet box & globe particle!
          </p>

          <div className="settings-list">
            {LUGGAGE_SKINS.map((skin) => {
              const owned = unlockedSkins.includes(skin.id);
              const equipped = equippedSkin === skin.id;
              const canAfford = coins >= skin.cost;

              return (
                <div key={skin.id} className="setting-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <div className="skin-swatches">
                      {skin.preview.map((hex) => (
                        <span key={hex} style={{ background: hex }} />
                      ))}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="setting-label">{skin.name}</div>
                      <div className="setting-desc">{skin.tagline}</div>
                    </div>
                  </div>

                  <button
                    className={`shop-action-btn ${
                      equipped ? 'equipped' : owned ? 'owned' : canAfford ? 'buy' : 'locked'
                    }`}
                    disabled={!owned && !canAfford}
                    onClick={() => onBuyOrEquip(skin.id)}
                  >
                    {equipped ? (
                      <>
                        <Check size={14} /> Active
                      </>
                    ) : owned ? (
                      'Equip'
                    ) : (
                      <>
                        {!canAfford && <Lock size={12} />}
                        {skin.cost}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          <button className="toy-btn toy-btn-primary" style={{ width: '100%' }} onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
