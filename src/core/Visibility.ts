/** 后台切换恢复处理 */
export class VisibilityHandler {
  private static onHidden: (() => void) | null = null;
  private static bound = false;

  /** 注册后台切换回调 */
  static register(onHidden: () => void): void {
    VisibilityHandler.onHidden = onHidden;
    if (!VisibilityHandler.bound) {
      document.addEventListener('visibilitychange', VisibilityHandler.handleChange);
      // 微信 WebView 兼容
      if (typeof (window as unknown as Record<string, unknown>).WeixinJSBridge !== 'undefined') {
        document.addEventListener('resume', onHidden);
      }
      VisibilityHandler.bound = true;
    }
  }

  /** 移除监听 */
  static unregister(): void {
    document.removeEventListener('visibilitychange', VisibilityHandler.handleChange);
    VisibilityHandler.onHidden = null;
    VisibilityHandler.bound = false;
  }

  private static handleChange(): void {
    if (document.hidden && VisibilityHandler.onHidden) {
      VisibilityHandler.onHidden();
    }
  }
}
