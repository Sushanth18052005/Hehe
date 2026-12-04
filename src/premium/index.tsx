/**
 * Premium Module Loader
 *
 * Two sources, in priority order:
 *
 *  1. `ui/premium/` — the free-standing UI panels that ship WITH this repo
 *     (Modes manager, Role Insight, Auto Answer cards, negotiation coaching).
 *     Tracked in git, so a clone gets a working UI.
 *  2. `premium/src/` — the private submodule's components. Absent in a
 *     source-available build; when absent, the globs return nothing.
 *
 * If neither provides a component, a no-op fallback is used. No build errors.
 *
 * The precedence matters: `ui/premium` must win so the tracked panels are used
 * even when a private `premium/` checkout is present but does not carry them.
 */
import React from 'react';

// ─── No-op fallbacks ────────────────────────────────────────────────
const NullComponent: React.FC<any> = () => null;

/**
 * Resolve a component from the merged glob map, preferring the first matching
 * path in `order`. Returns `fallback` when nothing matches.
 */
function pick<T>(
  mods: Record<string, any>,
  order: readonly string[],
  name: string,
  fallback: T,
): T {
  for (const suffix of order) {
    const key = Object.keys(mods).find((k) => k.endsWith(suffix));
    if (key) {
      const mod = mods[key];
      const value = mod?.[name];
      if (value) return value as T;
    }
  }
  return fallback;
}

// ─── Component globs (tracked UI first, private submodule second) ────
const _modesSettings = import.meta.glob<any>(
  ['../../ui/premium/ModesSettings.tsx', '../../premium/src/ModesSettings.tsx'],
  { eager: true },
);
const _roleInsight = import.meta.glob<any>(
  ['../../ui/premium/RoleInsightPanel.tsx', '../../premium/src/RoleInsightPanel.tsx'],
  { eager: true },
);
const _autoAnswerModelCard = import.meta.glob<any>(
  ['../../ui/premium/AutoAnswerModelCard.tsx', '../../premium/src/AutoAnswerModelCard.tsx'],
  { eager: true },
);
const _autoAnswerAccessDialog = import.meta.glob<any>(
  ['../../ui/premium/AutoAnswerAccessDialog.tsx', '../../premium/src/AutoAnswerAccessDialog.tsx'],
  { eager: true },
);
const _autoAnswerStopSharingDialog = import.meta.glob<any>(
  ['../../ui/premium/AutoAnswerStopSharingDialog.tsx', '../../premium/src/AutoAnswerStopSharingDialog.tsx'],
  { eager: true },
);
const _negotiationCard = import.meta.glob<any>(
  ['../../ui/premium/NegotiationCoachingCard.tsx', '../../premium/src/NegotiationCoachingCard.tsx'],
  { eager: true },
);

// ─── Ad / promo cards: private submodule only (never shipped here) ──
const _profileVis = import.meta.glob<any>(
  '../../premium/src/ProfileVisualizer.tsx',
  { eager: true }
);
const _profileToaster = import.meta.glob<any>(
  '../../premium/src/ProfileFeatureToaster.tsx',
  { eager: true }
);
const _jdToaster = import.meta.glob<any>(
  '../../premium/src/JDAwarenessToaster.tsx',
  { eager: true }
);
const _remoteCampaignToaster = import.meta.glob<any>(
  '../../premium/src/RemoteCampaignToaster.tsx',
  { eager: true }
);
const _nativelyApiPromo = import.meta.glob<any>(
  '../../premium/src/NativelyApiPromoToaster.tsx',
  { eager: true }
);
const _maxUltraUpgradeToaster = import.meta.glob<any>(
  '../../premium/src/MaxUltraUpgradeToaster.tsx',
  { eager: true }
);

/**
 * Every ad card's component is in this build. The card scheduler only
 * schedules ad stages when this is true: a stage whose component is a no-op
 * would hold the single card slot for the session while rendering nothing.
 */
export const PREMIUM_ADS_AVAILABLE =
  Object.keys(_nativelyApiPromo).length > 0
  && Object.keys(_profileToaster).length > 0
  && Object.keys(_jdToaster).length > 0
  && Object.keys(_maxUltraUpgradeToaster).length > 0;

// ─── Exports (always safe to import) ────────────────────────────────
export const ModesSettings: React.FC<any> = pick(
  _modesSettings,
  ['/ui/premium/ModesSettings.tsx', '/premium/src/ModesSettings.tsx'],
  'default',
  NullComponent,
);

export const RoleInsightPanel: React.FC<any> = pick(
  _roleInsight,
  ['/ui/premium/RoleInsightPanel.tsx', '/premium/src/RoleInsightPanel.tsx'],
  'RoleInsightPanel',
  NullComponent,
);

export const AutoAnswerModelCard: React.FC<any> = pick(
  _autoAnswerModelCard,
  ['/ui/premium/AutoAnswerModelCard.tsx', '/premium/src/AutoAnswerModelCard.tsx'],
  'AutoAnswerModelCard',
  NullComponent,
);

export const AutoAnswerAccessDialog: React.FC<any> = pick(
  _autoAnswerAccessDialog,
  ['/ui/premium/AutoAnswerAccessDialog.tsx', '/premium/src/AutoAnswerAccessDialog.tsx'],
  'AutoAnswerAccessDialog',
  NullComponent,
);

export const AutoAnswerStopSharingDialog: React.FC<any> = pick(
  _autoAnswerStopSharingDialog,
  ['/ui/premium/AutoAnswerStopSharingDialog.tsx', '/premium/src/AutoAnswerStopSharingDialog.tsx'],
  'AutoAnswerStopSharingDialog',
  NullComponent,
);

export const NegotiationCoachingCard: React.FC<any> = pick(
  _negotiationCard,
  ['/ui/premium/NegotiationCoachingCard.tsx', '/premium/src/NegotiationCoachingCard.tsx'],
  'NegotiationCoachingCard',
  NullComponent,
);

// Private-submodule-only components.
export const ProfileVisualizer: React.FC<any> =
  pick(_profileVis, ['/premium/src/ProfileVisualizer.tsx'], 'ProfileVisualizer', NullComponent);

export const ProfileFeatureToaster: React.FC<any> =
  pick(_profileToaster, ['/premium/src/ProfileFeatureToaster.tsx'], 'ProfileFeatureToaster', NullComponent);

export const JDAwarenessToaster: React.FC<any> =
  pick(_jdToaster, ['/premium/src/JDAwarenessToaster.tsx'], 'JDAwarenessToaster', NullComponent);

export const RemoteCampaignToaster: React.FC<any> =
  pick(_remoteCampaignToaster, ['/premium/src/RemoteCampaignToaster.tsx'], 'RemoteCampaignToaster', NullComponent);

export const NativelyApiPromoToaster: React.FC<any> =
  pick(_nativelyApiPromo, ['/premium/src/NativelyApiPromoToaster.tsx'], 'NativelyApiPromoToaster', NullComponent);

export const MaxUltraUpgradeToaster: React.FC<any> =
  pick(_maxUltraUpgradeToaster, ['/premium/src/MaxUltraUpgradeToaster.tsx'], 'MaxUltraUpgradeToaster', NullComponent);

// Kept for callers that imported the old helper name.
export { NullComponent };
