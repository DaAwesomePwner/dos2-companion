import { AlertTriangle, CheckCircle2, Package } from 'lucide-react';
import type { GiftBagId } from '../types/grimoire';
import { GIFT_BAGS } from '../data/meta';

interface GiftBagSectionProps {
  giftBagsEnabled: boolean;
  enabledGiftBags: GiftBagId[];
  scriptExtenderAchievements: boolean;
  onChangeGiftBagsEnabled: (enabled: boolean) => void;
  onToggleGiftBag: (id: GiftBagId) => void;
  onSetAllGiftBags: (ids: GiftBagId[]) => void;
  onChangeScriptExtender: (enabled: boolean) => void;
}

export function GiftBagSection({
  giftBagsEnabled,
  enabledGiftBags,
  scriptExtenderAchievements,
  onChangeGiftBagsEnabled,
  onToggleGiftBag,
  onSetAllGiftBags,
  onChangeScriptExtender,
}: GiftBagSectionProps) {
  const showWarning = giftBagsEnabled && !scriptExtenderAchievements;

  return (
    <div className="form-section">
      <div className="form-section__head">
        <h4>
          <Package size={15} aria-hidden="true" />
          Larian Gift Bags (Mods)
        </h4>
        <span className="text-muted text-sm">
          {enabledGiftBags.length} / {GIFT_BAGS.length} selected
        </span>
      </div>

      <label className="checkbox-card">
        <input
          type="checkbox"
          checked={giftBagsEnabled}
          onChange={(e) => onChangeGiftBagsEnabled(e.target.checked)}
        />
        <div>
          <strong>Enable Larian Gift Bags on this playthrough</strong>
          <p>
            Track which official Definitive Edition Gift Bag modifications are active in this save.
          </p>
        </div>
      </label>

      {giftBagsEnabled && (
        <>
          <label className="checkbox-card checkbox-card--emerald">
            <input
              type="checkbox"
              checked={scriptExtenderAchievements}
              onChange={(e) => onChangeScriptExtender(e.target.checked)}
            />
            <div>
              <strong>Using Norbyte’s Script Extender (Achievements Re-enabled)</strong>
              <p>
                Check this if you play on PC with Script Extender to dismiss the Steam achievement
                lockout warning.
              </p>
            </div>
          </label>

          {showWarning ? (
            <div className="inline-alert inline-alert--amber" role="alert">
              <AlertTriangle size={16} aria-hidden="true" />
              <span>
                Enabling any Gift Bag natively disables Steam achievements on this save unless
                Norbyte’s Script Extender is installed.
              </span>
            </div>
          ) : (
            <div className="inline-alert inline-alert--emerald">
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>Script Extender acknowledged — Steam achievement warning dismissed.</span>
            </div>
          )}

          <div className="giftbag-bulk-actions">
            <button
              type="button"
              className="btn btn--text"
              onClick={() => onSetAllGiftBags(GIFT_BAGS.map((g) => g.id))}
            >
              Select All 16
            </button>
            <button
              type="button"
              className="btn btn--text"
              onClick={() => onSetAllGiftBags([])}
            >
              Clear All
            </button>
          </div>

          <div className="giftbag-grid">
            {GIFT_BAGS.map((bag) => {
              const checked = enabledGiftBags.includes(bag.id);
              return (
                <label
                  key={bag.id}
                  className={`giftbag-item ${checked ? 'giftbag-item--checked' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleGiftBag(bag.id)}
                  />
                  <div>
                    <div className="giftbag-item__name">{bag.name}</div>
                    <div className="giftbag-item__desc">{bag.description}</div>
                    <div className="giftbag-item__impact">{bag.impactNote}</div>
                  </div>
                </label>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
