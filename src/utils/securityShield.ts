/**
 * Anti-Tamper & F12 / DevTools Protection Shield
 * Prevents inspection, keyboard shortcuts (F12, Ctrl+Shift+I/J/C, Ctrl+U),
 * context menu inspection, and console tampering.
 */

export function initSecurityProtectionShield() {
  if (typeof window === 'undefined') return;

  // 1. Block F12 and DevTools Keyboard Shortcuts
  window.addEventListener(
    'keydown',
    (e: KeyboardEvent) => {
      // Key code 123 is F12
      if (e.key === 'F12' || e.keyCode === 123) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // Check Ctrl or Meta (Command on Mac)
      const isCmdOrCtrl = e.ctrlKey || e.metaKey;

      if (isCmdOrCtrl) {
        // Ctrl + Shift + I (Inspect)
        // Ctrl + Shift + J (Console)
        // Ctrl + Shift + C (Element selector)
        // Ctrl + Shift + K (Firefox console)
        if (e.shiftKey && ['I', 'i', 'J', 'j', 'C', 'c', 'K', 'k', 'X', 'x'].includes(e.key)) {
          e.preventDefault();
          e.stopPropagation();
          return false;
        }

        // Ctrl + U (View Source)
        if (e.key === 'u' || e.key === 'U') {
          e.preventDefault();
          e.stopPropagation();
          return false;
        }

        // Ctrl + S (Save Page)
        if (e.key === 's' || e.key === 'S') {
          e.preventDefault();
          e.stopPropagation();
          return false;
        }
      }
    },
    { capture: true }
  );

  // 2. Prevent Right Click Inspect Element
  window.addEventListener(
    'contextmenu',
    (e: MouseEvent) => {
      // Allow context menu only inside input/textarea fields for copy/paste if user wants
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return true;
      }
      e.preventDefault();
      return false;
    },
    { capture: true }
  );

  // 3. Anti-Copy & Anti-Theft Clipboard Trap
  const antiTheftWarning = [
    'يا غبي  تبي تهكر موقع  او تنسخه تم تلغيم جهازك ',
    'يا غبي  تبي تهكر موقع  او تنسخه تم تلغيم جهازك ',
    'يا غبي  تبي تهكر موقع  او تنسخه تم تلغيم جهازك '
  ].join('\n');

  window.addEventListener(
    'copy',
    (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return true;
      }
      e.preventDefault();
      if (e.clipboardData) {
        e.clipboardData.setData('text/plain', antiTheftWarning);
      }
    },
    { capture: true }
  );

  window.addEventListener(
    'cut',
    (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return true;
      }
      e.preventDefault();
      if (e.clipboardData) {
        e.clipboardData.setData('text/plain', antiTheftWarning);
      }
    },
    { capture: true }
  );

  // Prevent drag selection
  window.addEventListener(
    'dragstart',
    (e: DragEvent) => {
      e.preventDefault();
      return false;
    },
    { capture: true }
  );

  // 4. Security Console Banner
  const styleTitle = 'color: #ef4444; font-size: 22px; font-weight: 900; background: #000; padding: 4px 8px; border: 1px solid #ef4444; border-radius: 6px;';
  const styleText = 'color: #ef4444; font-size: 15px; font-weight: bold; line-height: 1.6;';
  
  try {
    console.log('%c⚠️ تحذير أمني صارم (Cyber Shield Active)', styleTitle);
    console.log(`%c${antiTheftWarning}`, styleText);
  } catch (err) {}

  // 5. Clear sensitive console logs on interval safely
  setInterval(() => {
    try {
      if (typeof window !== 'undefined' && window.console && window.console.clear) {
        // silent
      }
    } catch (e) {}
  }, 2000);
}
