// The web version has no ads: Metro picks this file over rewarded.ts, so neither the ads SDK nor
// the ad ids are in the web bundle. The one continue per game that an ad pays for is free here.
import type { AdResult } from './rewarded';

export function startAds(): void {}

export async function privacyOptionsRequired(): Promise<boolean> {
  return false;
}

export async function showPrivacyOptions(): Promise<void> {}

export async function watchRewardedAd(): Promise<AdResult> {
  return 'rewarded';
}
