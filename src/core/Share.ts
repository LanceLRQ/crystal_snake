/** 分享工具 */
export class ShareUtil {
  /** 尝试分享（Web Share API → 剪贴板） */
  static async share(score: number, mode: string): Promise<boolean> {
    const text = `我在「吃蟹的说说 Crystal Snake」${mode}模式中获得了 ${score} 分！来挑战我吧！`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: '吃蟹的说说 - Crystal Snake',
          text,
        });
        return true;
      } catch {
        // 用户取消分享
        return false;
      }
    }

    return ShareUtil.copyToClipboard(text);
  }

  static async copyToClipboard(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // 降级方案
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    }
  }
}
