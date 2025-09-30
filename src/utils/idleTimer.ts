export interface IdleTimerConfig {
  timeout: number;
  onTimeout: () => void;
  onExpired?: () => void;
}

export class IdleTimer {
  private timeout: number;
  private onTimeout: () => void;
  private interval: NodeJS.Timeout | null = null;
  private timeoutTracker: NodeJS.Timeout | null = null;
  private eventHandler: () => void;

  constructor({ timeout, onTimeout, onExpired }: IdleTimerConfig) {
    this.timeout = timeout;
    this.onTimeout = onTimeout;
    this.eventHandler = this.updateExpiredTime.bind(this);

    // Check if already expired
    const expiredTime = parseInt(localStorage.getItem('_expiredTime') || '0', 10);
    if (expiredTime > 0 && expiredTime < Date.now()) {
      onExpired?.();
      return;
    }

    this.startTracking();
    this.startInterval();
  }

  private startInterval(): void {
    this.updateExpiredTime();

    this.interval = setInterval(() => {
      const expiredTime = parseInt(localStorage.getItem('_expiredTime') || '0', 10);
      if (expiredTime < Date.now()) {
        this.onTimeout();
        this.cleanup();
      }
    }, 1000);
  }

  private updateExpiredTime(): void {
    if (this.timeoutTracker) {
      clearTimeout(this.timeoutTracker);
    }

    this.timeoutTracker = setTimeout(() => {
      localStorage.setItem('_expiredTime', (Date.now() + this.timeout * 1000).toString());
    }, 300);
  }

  private startTracking(): void {
    window.addEventListener('mousemove', this.eventHandler);
    window.addEventListener('scroll', this.eventHandler);
    window.addEventListener('keydown', this.eventHandler);
  }

  cleanup(): void {
    localStorage.removeItem('_expiredTime');

    if (this.interval) {
      clearInterval(this.interval);
    }

    if (this.timeoutTracker) {
      clearTimeout(this.timeoutTracker);
    }

    window.removeEventListener('mousemove', this.eventHandler);
    window.removeEventListener('scroll', this.eventHandler);
    window.removeEventListener('keydown', this.eventHandler);
  }
}