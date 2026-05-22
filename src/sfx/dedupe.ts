import type { SfxCandidate, SfxCategory } from './types';

const SAME_KEY_COOLDOWN_MS = 20_000;
const SAME_CATEGORY_COOLDOWN_MS = 600;
const HEAVY_IMPACT_COOLDOWN_MS = 900;

export function createDedupeKey(candidate: Pick<SfxCandidate, 'category' | 'normalizedText' | 'pageY'>): string {
  return `${candidate.category}:${candidate.normalizedText}:${Math.round(candidate.pageY / 80)}`;
}

export class SfxDedupeStore {
  private readonly lastPlayedByKey = new Map<string, number>();
  private readonly lastPlayedByCategory = new Map<SfxCategory, number>();
  private lastHeavyImpactAt: number | undefined;

  canPlay(candidate: SfxCandidate, now = Date.now()): boolean {
    const key = createDedupeKey(candidate);
    const lastKeyPlayedAt = this.lastPlayedByKey.get(key);
    if (lastKeyPlayedAt !== undefined && now - lastKeyPlayedAt < SAME_KEY_COOLDOWN_MS) {
      return false;
    }

    if (candidate.category) {
      const lastCategoryPlayedAt = this.lastPlayedByCategory.get(candidate.category);
      if (lastCategoryPlayedAt !== undefined && now - lastCategoryPlayedAt < SAME_CATEGORY_COOLDOWN_MS) {
        return false;
      }
    }

    if (isHeavyImpact(candidate) && this.lastHeavyImpactAt !== undefined && now - this.lastHeavyImpactAt < HEAVY_IMPACT_COOLDOWN_MS) {
      return false;
    }

    return true;
  }

  markPlayed(candidate: SfxCandidate, now = Date.now()): void {
    this.lastPlayedByKey.set(createDedupeKey(candidate), now);

    if (candidate.category) {
      this.lastPlayedByCategory.set(candidate.category, now);
    }

    if (isHeavyImpact(candidate)) {
      this.lastHeavyImpactAt = now;
    }
  }
}

function isHeavyImpact(candidate: SfxCandidate): boolean {
  return (candidate.category === 'impact' || candidate.category === 'crash') && candidate.intensity >= 0.75;
}
