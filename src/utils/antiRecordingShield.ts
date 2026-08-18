/**
 * Anti-Recording & Anti-Screenshot Privacy Shield with Audio Alert & Bypass Control
 */

// Web Audio API Beep Generator for Privacy Alert
export function playPrivacyAlertSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    // Create dual-tone privacy alert
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.25); // Drop to A4
    
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch (err) {
    // Audio may be blocked before first user gesture
  }
}

export type AntiCaptureCallback = (blocked: boolean, reason?: string) => void;

class AntiRecordingManager {
  private isBypassed: boolean = false;
  private isBlocked: boolean = false;
  private callbacks: Set<AntiCaptureCallback> = new Set();
  private unblockTimer: any = null;

  constructor() {
    this.initListeners();
  }

  public setBypass(bypass: boolean) {
    this.isBypassed = bypass;
    if (bypass && this.isBlocked) {
      this.unblock();
    }
  }

  public getBypass(): boolean {
    return this.isBypassed;
  }

  public subscribe(cb: AntiCaptureCallback) {
    this.callbacks.add(cb);
    return () => {
      this.callbacks.delete(cb);
    };
  }

  private notify(blocked: boolean, reason?: string) {
    this.callbacks.forEach((cb) => cb(blocked, reason));
  }

  public triggerBlock(reason: string = 'تم رصد محاولة تصوير أو تسجيل شاشة') {
    if (this.isBypassed) return; // Bypass allows recording if explicitly enabled

    this.isBlocked = true;
    playPrivacyAlertSound();
    this.notify(true, reason);

    if (this.unblockTimer) clearTimeout(this.unblockTimer);
    this.unblockTimer = setTimeout(() => {
      this.unblock();
    }, 4000);
  }

  public unblock() {
    this.isBlocked = false;
    this.notify(false);
  }

  private initListeners() {
    if (typeof window === 'undefined') return;

    // 1. Detect PrintScreen and screenshot combinations
    window.addEventListener(
      'keyup',
      (e: KeyboardEvent) => {
        if (e.key === 'PrintScreen' || e.keyCode === 44) {
          e.preventDefault();
          this.triggerBlock('تم رصد زر تصوير الشاشة (PrtScn)');
        }
      },
      { capture: true }
    );

    window.addEventListener(
      'keydown',
      (e: KeyboardEvent) => {
        // PrintScreen key down
        if (e.key === 'PrintScreen' || e.keyCode === 44) {
          e.preventDefault();
          this.triggerBlock('تم رصد زر تصوير الشاشة (PrtScn)');
          return false;
        }

        const isCmdOrCtrl = e.ctrlKey || e.metaKey;

        // Windows Snipping tool (Win + Shift + S) or Mac (Cmd + Shift + 3/4/5)
        if (e.shiftKey && (e.key === 'S' || e.key === 's' || e.key === '3' || e.key === '4' || e.key === '5')) {
          if (isCmdOrCtrl || (e as any).metaKey) {
            this.triggerBlock('تم رصد اختصار لقطة الشاشة (Screenshot Shortcut)');
          }
        }

        // Ctrl + P (Print to PDF / Image)
        if (isCmdOrCtrl && (e.key === 'p' || e.key === 'P')) {
          e.preventDefault();
          this.triggerBlock('تم رصد محاولة طباعة أو تصوير المستند (Ctrl+P)');
          return false;
        }
      },
      { capture: true }
    );

    // 2. Window Blur / Screen Recording focus loss
    window.addEventListener('blur', () => {
      // When user opens snipping tool / recording overlay, blur occurs
      if (!this.isBypassed) {
        this.triggerBlock('تم حجب الشاشة لحماية الخصوصية أثناء الخروج من التطبيق');
      }
    });

    window.addEventListener('focus', () => {
      if (this.isBlocked && !this.isBypassed) {
        setTimeout(() => this.unblock(), 1200);
      }
    });
  }
}

export const antiRecordingManager = new AntiRecordingManager();
