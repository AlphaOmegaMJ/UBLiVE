/**
 * formValidation.js — Accessible post-interaction form validation & ARIA sync.
 * Follows modern :user-invalid + fallback pattern with a single polite live region.
 */

const flagged = new WeakSet();
const announced = new WeakSet();
const dirtyState = new WeakMap();

let announcer = null;
let announceTimer = null;
let announcedField = null;

function ensureAnnouncer() {
  if (announcer || typeof document === 'undefined') return announcer;
  announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.classList.add('visually-hidden');
  document.body.append(announcer);
  return announcer;
}

function linkError(el, shown) {
  const errorId = el.dataset?.error;
  if (!errorId) return;
  const ids = (el.getAttribute('aria-describedby') || '')
    .split(/\s+/)
    .filter(id => id && id !== errorId);
  if (shown) ids.push(errorId);
  if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
  else el.removeAttribute('aria-describedby');
}

function spokenText(node) {
  const copy = node.cloneNode(true);
  copy.querySelectorAll('[aria-hidden="true"]').forEach(n => n.remove());
  copy.querySelectorAll('[role="img"][aria-label]').forEach(n => {
    n.replaceWith(`${n.getAttribute('aria-label')}: `);
  });
  return copy.textContent.replace(/\s+/g, ' ').trim();
}

function announceError(el) {
  const error = document.getElementById(el.dataset?.error || '');
  if (!error) return;
  const region = ensureAnnouncer();
  if (!region) return;
  const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
  clearTimeout(announceTimer);
  region.textContent = '';
  announcedField = el;
  announceTimer = setTimeout(() => {
    region.textContent = label + spokenText(error);
  }, 500);
}

/**
 * Stricter email legitimacy check on top of native type="email"
 * (rejects bare local-only hosts like user@localserver).
 */
export function isValidEmailAddress(raw) {
  const value = String(raw || '').trim();
  if (value.length < 5 || value.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

export function attachFormValidation(formEl) {
  if (!formEl || formEl.dataset.validationBound === 'true') return;
  formEl.dataset.validationBound = 'true';

  const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports?.('selector(:user-invalid)');

  const validateCustomRules = (el) => {
    if (el.type === 'email' && el.value.trim()) {
      el.setCustomValidity(
        isValidEmailAddress(el.value)
          ? ''
          : 'Enter an email address in the format you@example.com.'
      );
    } else if (el.type === 'email') {
      el.setCustomValidity('');
    }
  };

  const syncAria = (el, shouldAnnounce = false) => {
    if (!el?.matches?.('input, select, textarea')) return;
    validateCustomRules(el);
    const invalid = supportsUserInvalid
      ? el.matches(':user-invalid')
      : el.classList.contains('user-invalid-fallback');

    if (invalid) {
      if (shouldAnnounce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        if (announcer) announcer.textContent = '';
      }
    }
  };

  const updateFallback = (el, shouldAnnounce = false) => {
    if (supportsUserInvalid || !el?.validity) return;
    validateCustomRules(el);
    const isValid = el.validity.valid;
    el.classList.toggle('user-invalid-fallback', !isValid);
    el.classList.toggle('user-valid-fallback', isValid);
    syncAria(el, shouldAnnounce);
  };

  formEl.querySelectorAll('input, select, textarea').forEach(el => {
    if (!el.hasAttribute('aria-invalid')) el.setAttribute('aria-invalid', 'false');
  });

  formEl.addEventListener('blur', (e) => {
    const el = e.target;
    if (!el?.matches?.('input, select, textarea')) return;
    validateCustomRules(el);
    if (!supportsUserInvalid) {
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasBlurred = true;
      dirtyState.set(el, state);
      if (state.hasInteracted) updateFallback(el, true);
    } else {
      syncAria(el, true);
    }
  }, true);

  formEl.addEventListener('input', (e) => {
    const el = e.target;
    if (!el?.matches?.('input, select, textarea')) return;
    validateCustomRules(el);
    if (!supportsUserInvalid) {
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(el, state);
      if (state.hasBlurred) updateFallback(el, false);
    } else if (el.hasAttribute('aria-invalid')) {
      syncAria(el, false);
    }
  });

  formEl.addEventListener('change', (e) => {
    const el = e.target;
    if (!el?.matches?.('input, select, textarea')) return;
    validateCustomRules(el);
    if (!supportsUserInvalid) {
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(el, state);
      if (state.hasBlurred) updateFallback(el, true);
    } else {
      syncAria(el, true);
    }
  }, true);

  formEl.addEventListener('invalid', (e) => {
    const el = e.target;
    announced.add(el);
    if (!supportsUserInvalid) {
      dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
      updateFallback(el, false);
    } else {
      syncAria(el, false);
    }
  }, true);

  formEl.addEventListener('reset', () => {
    setTimeout(() => {
      [...formEl.elements].forEach(el => {
        if (!el?.matches?.('input, select, textarea')) return;
        dirtyState.delete(el);
        el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
        el.setCustomValidity('');
        syncAria(el, false);
      });
    });
  }, true);
}
