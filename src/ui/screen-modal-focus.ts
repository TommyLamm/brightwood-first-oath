/** Keep Tab on visible controls at the boundaries of a covered interface. */
export function containTabFocus(layer: HTMLElement, event: KeyboardEvent, fallback?: () => void): void {
  if (event.defaultPrevented || event.key !== 'Tab' || event.ctrlKey || event.altKey || event.metaKey) return;
  const controls = Array.from(layer.querySelectorAll<HTMLElement>(
    'button, input, select, textarea, a[href], summary, [tabindex]',
  )).filter((element) => element.tabIndex >= 0 && !element.matches(':disabled')
    && !element.closest('[hidden], [inert]') && element.getClientRects().length > 0
    && getComputedStyle(element).visibility !== 'hidden');
  const activeIndex = controls.indexOf(layer.ownerDocument.activeElement as HTMLElement);
  if (controls.length === 0) {
    event.preventDefault();
    fallback?.();
  } else if (activeIndex < 0 || (event.shiftKey ? activeIndex === 0 : activeIndex === controls.length - 1)) {
    event.preventDefault();
    controls[event.shiftKey ? controls.length - 1 : 0]!.focus();
  }
}

/** Keyboard containment and focus restoration for full-screen cards. */
export function createScreenModalFocus(layer: HTMLElement, backgrounds: readonly HTMLElement[]) {
  const document = layer.ownerDocument;
  let open = false;
  let previousFocus: HTMLElement | null = null;
  const previousInert = new Map<HTMLElement, boolean>();

  const focusCard = (): void => {
    if (!open || !document.hasFocus() || layer.contains(document.activeElement)) return;
    const card = layer.querySelector<HTMLElement>('[role="dialog"]');
    const initial = card?.querySelector<HTMLElement>(
      '[data-focus="focus-resume"], [data-focus="title-retry-save"], [data-focus="retry-map-load"], '
      + '[data-focus="local-conflict-reload"], input:not(:disabled), textarea:not(:disabled)',
    );
    (initial ?? card)?.focus({ preventScroll: true });
  };
  document.defaultView?.addEventListener('focus', focusCard);

  const focusMapRetry = (event: FocusEvent): void => {
    const target = event.target;
    if (!open || !document.hasFocus() || !(target instanceof HTMLElement) || target.getAttribute('role') !== 'dialog') return;
    target.querySelector<HTMLButtonElement>('[data-focus="retry-map-load"]:not(:disabled)')?.focus({ preventScroll: true });
  };
  layer.addEventListener('focusin', focusMapRetry);

  const restoreBackground = (): void => {
    for (const [element, inert] of previousInert) element.inert = inert;
    previousInert.clear();
  };

  return {
    sync(): void {
      const nextOpen = !layer.hidden;
      if (nextOpen && !open) {
        previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        for (const element of backgrounds) {
          previousInert.set(element, element.inert);
          element.inert = true;
        }
      } else if (!nextOpen && open) {
        restoreBackground();
        if (document.hasFocus() && previousFocus?.isConnected && !previousFocus.closest('[inert]')) {
          previousFocus.focus({ preventScroll: true });
        }
        previousFocus = null;
      }
      open = nextOpen;
      focusCard();
    },
    onKeyDown(event: KeyboardEvent): void {
      if (open) containTabFocus(layer, event, focusCard);
    },
    dispose(): void {
      document.defaultView?.removeEventListener('focus', focusCard);
      layer.removeEventListener('focusin', focusMapRetry);
      restoreBackground();
    },
  };
}
