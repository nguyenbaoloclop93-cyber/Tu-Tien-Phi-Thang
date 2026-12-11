// This cache belongs to the current page, never to a saved character.
export function createModuleLoader(importer) {
  let status = 'idle', module = null, promise = null, attempt = 0;
  return Object.freeze({
    state: () => status,
    peek: () => module,
    load({retry = false} = {}) {
      if (promise && !(retry && status === 'error')) return promise;
      const currentAttempt = attempt++;
      status = 'loading';
      promise = Promise.resolve().then(() => importer(currentAttempt)).then(value => {
        module = value;
        status = 'ready';
        return value;
      }, error => {
        status = 'error';
        throw error;
      });
      return promise;
    }
  });
}

export const forgeModule = createModuleLoader(async attempt => {
  // A rejected browser module-map entry must not poison an explicit retry.
  // The worker strips this fragment before its existing shell-cache lookup.
  const url = new URL('./forge-views.js', import.meta.url);
  if (attempt) url.hash = 'forge-retry-' + attempt;
  const module = await import(url.href);
  if (typeof module.forgeView !== 'function' || typeof module.forgeControls !== 'function') {
    throw Error('Giao diện Lò Rèn chưa sẵn sàng.');
  }
  return module;
});

export function lazyForgeView(c, ctx, loader = forgeModule) {
  const module = loader.peek();
  if (module) return module.forgeView(c, ctx);
  const failed = loader.state() === 'error';
  return '<section class="panel spaced" data-lazy-forge="' + (failed ? 'error' : 'loading') + '" aria-busy="' + !failed + '">' +
    '<p role="status" aria-live="polite">' + (failed ? 'Chưa tải được Lò Rèn. Kiểm tra kết nối rồi thử lại.' : 'Đang mở Lò Rèn…') + '</p>' +
    (failed ? '<button class="btn primary" data-act="forgeRetry">Thử lại</button>' :
      '<div aria-hidden="true" style="display:grid;gap:12px;padding:12px 0">' +
      [72, 100, 88].map(width => '<div style="height:20px;width:' + width + '%;border-radius:6px;background:var(--surface2)"></div>').join('') + '</div>') + '</section>';
}

export function lazyForgeControls({ctx, get, getPage, mutate, refresh, notify, loader = forgeModule}) {
  let controller = null, scopeId, scopePage, revision = 0, observedPromise = null, observedRevision = -1;
  function scope() {
    const id = get()?.id ?? null, page = getPage();
    if (id !== scopeId || page !== scopePage) {
      scopeId = id; scopePage = page; revision++;
    }
    return {id, page, revision};
  }
  function current(expected) {
    const now = scope();
    return now.id === expected.id && now.page === expected.page && now.revision === expected.revision;
  }
  function requireCurrent(expected) {
    if (!expected.id || expected.page !== 'forge' || !current(expected)) {
      throw Error('Nhân vật hoặc màn hình đã thay đổi. Hãy mở lại Lò Rèn.');
    }
  }
  function controls(module) {
    return controller ??= module.forgeControls({ctx, get, refresh, notify, mutate: fn => {
      const expected = scope();
      requireCurrent(expected);
      return mutate((c, t) => {
        requireCurrent(expected);
        if (c.id !== expected.id) throw Error('Nhân vật đã thay đổi. Hãy mở lại Lò Rèn.');
        return fn(c, t);
      });
    }});
  }
  function ensure(retry = false) {
    const expected = scope(), status = loader.state();
    if (!expected.id || expected.page !== 'forge' || status === 'ready' || status === 'error' && !retry) return null;
    const pending = loader.load({retry});
    if (pending !== observedPromise || expected.revision !== observedRevision) {
      observedPromise = pending; observedRevision = expected.revision;
      const redraw = () => { if (current(expected)) refresh(true); };
      // Both outcomes render the current screen; a rejected import is not a game action.
      pending.then(redraw, redraw);
    }
    return pending;
  }
  async function handle(command) {
    if (command === 'forgeRetry') {
      const expected = scope();
      requireCurrent(expected);
      ensure(true); refresh(true);
      return true;
    }
    if (!/^(forgeTab|forgePick|forgeLock|forgeSac|forge):/.test(command)) return false;
    const expected = scope();
    requireCurrent(expected);
    const module = await loader.load();
    requireCurrent(expected);
    return controls(module).handle(command);
  }
  function change(input) {
    if (!input.dataset.forgeWant && !input.dataset.forgeGem) return false;
    const expected = scope(), module = loader.peek();
    if (!module || !expected.id || expected.page !== 'forge') return true;
    return controls(module).change(input);
  }
  return {ensure, handle, change};
}
