import { GAME_CONFIG } from '../config/GameConfig';

export class ComboTracker {
  private count = 0;
  private timer = 0;
  private multiplier = 1.0;

  getCount(): number {
    return this.count;
  }

  getMultiplier(): number {
    return this.multiplier;
  }

  getTimer(): number {
    return this.timer;
  }

  /** 吃到特殊食物，Combo+1 */
  onSpecialFood(): void {
    this.count++;
    this.timer = GAME_CONFIG.COMBO_TIMEOUT;
    this.updateMultiplier();
  }

  /** 吃到苹果，重置 Combo */
  onApple(): void {
    this.reset();
  }

  /** 每帧更新 */
  update(dt: number): void {
    if (this.timer > 0) {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.reset();
      }
    }
  }

  /** 重置 */
  reset(): void {
    this.count = 0;
    this.timer = 0;
    this.multiplier = 1.0;
  }

  private updateMultiplier(): void {
    const thresholds = GAME_CONFIG.COMBO_THRESHOLDS;
    let mult = 1.0;
    for (const t of thresholds) {
      if (this.count >= t.count) {
        mult = t.multiplier;
      }
    }
    this.multiplier = mult;
  }
}
