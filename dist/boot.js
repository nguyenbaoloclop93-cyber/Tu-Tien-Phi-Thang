// Finish an application-shell update before importing modules from a saved shell.
// Character records and account preferences are never changed by this bootstrap.
const RELEASE = '0.4.27-dev-combat-expansion-001-encounter-profiles';
if(new URLSearchParams(location.search).get('save')==='expansion'){
  document.querySelector('#enter-account').href='/signin-with-chatgpt?return_to=%2F%3Fsave%3Dexpansion';
}

function workerRelease(worker) {
  if (!worker) return Promise.resolve(null);
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const finish = value => {
      clearTimeout(timer);
      channel.port1.close();
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), 800);
    channel.port1.onmessage = event => finish(event.data?.release || null);
    try { worker.postMessage({type: 'TTPT_RELEASE'}, [channel.port2]); }
    catch { finish(null); }
  });
}

async function currentShell() {
  if (!('serviceWorker' in navigator)) return;
  const controlled = !!navigator.serviceWorker.controller;
  try {
    const registration = await navigator.serviceWorker.register('./sw.js', {updateViaCache: 'none'});
    await registration.update();
    const deadline = Date.now() + 45000;
    while (Date.now() < deadline) {
      if (await workerRelease(navigator.serviceWorker.controller) === RELEASE) return;
      registration.waiting?.postMessage({type: 'TTPT_ACTIVATE'});
      await new Promise(resolve => setTimeout(resolve, 150));
    }
    throw Error('Application update did not activate');
  } catch (error) {
    // Browsers without an existing shell can load the current network version.
    if (!controlled && !navigator.serviceWorker.controller) return;
    throw error;
  }
}

async function boot() {
  document.getElementById('gate-message').textContent = 'Đang chuẩn bị phiên bản mới…';
  await currentShell();
  await import('./start.js?v=' + RELEASE);
}

boot().catch(() => {
  document.documentElement.dataset.gate = 'unavailable';
  document.getElementById('gate-message').textContent = 'Chưa tải xong bản cập nhật. Hãy kiểm tra kết nối rồi chọn Thử lại. Nhân vật đã lưu vẫn được giữ trên thiết bị.';
});
