const WELCOME = 'Thiên địa vô tận, tiên đạo vô biên. Từ hôm nay, đạo hữu chính thức bước chân vào con đường tu tiên. Phàm nhân nghịch thiên, luyện khí nhập đạo, trải qua vạn kiếp để chứng đạo trường sinh.';
const STEPS = [
  ['Sơ nhập tiên đồ', 'character', '.pagehead', 'Xem cảnh giới, linh căn và các chỉ số chiến đấu của nhân vật. Tổng quan tập hợp lối tắt đến các hoạt động chính.'],
  ['Dẫn khí nhập thể', 'cultivate', '.focuspanel', 'Theo dõi tu vi hiện có và tốc độ hấp thu linh khí tại Thanh Vân Sơn. Khi dừng tu luyện, có thể bật lại ngay ở đây.'],
  ['Nghịch thiên đột phá', 'cultivate', '.twogrid > section:nth-child(2)', 'Kiểm tra tu vi, vật liệu và các bước chuẩn bị. Khi đủ điều kiện, có thể đột phá trong trận đang hỗ trợ mà giữ nguyên tiến trình giao chiến.'],
  ['Pháp bảo hộ thân', 'equipment', '.equip-tabs', 'Mở một ô trang bị để chọn món phù hợp. Xem yêu cầu cảnh giới và chỉ số trước khi mặc.'],
  ['Trảm yêu trừ ma', 'combat', '.panel', 'Chọn đối thủ vừa sức. Trong trận, theo dõi sinh lực, linh lực và nhật ký lượt.'],
  ['Tầm bảo thiên hạ', 'bag', '.panel', 'Lọc hành trang theo nhóm, mở chi tiết vật phẩm để kiểm tra công dụng và các thao tác có thể thực hiện.'],
  ['Luyện khí thành bảo', 'forge', '.panel', 'Chọn trang bị trong lò rèn và xem phí, yêu cầu trước khi cường hóa. Cần có trang bị phù hợp để thực hiện thao tác.'],
  ['Đan đạo nhập môn', 'professions', '.artisan-grid', 'Trong Bách Nghệ, chọn chế tạo rồi chọn đan phương. Cảnh giới, bậc nghề và nguyên liệu cần thiết được liệt kê trong công thức.'],
  ['Linh thú đồng hành', 'companions', '.panel', 'Mỗi linh thú ghi rõ cảnh giới và phí thu phục. Khi đã sở hữu, chọn linh thú đủ điều kiện để xuất chiến.'],
  ['Khai phủ lập đạo', 'domicile', '.opt-hero', 'Xem công trình của Động Phủ Thiên Cơ. Mỗi công trình hiển thị điều kiện nâng cấp và lợi ích của cấp hiện tại.'],
  ['Thiên cơ tự vận', 'automation', '.opt-section', 'Xem điều kiện của tác vụ, đặt hạn mức và phần tài nguyên dự trữ trước khi bật điều phối.'],
  ['Đại đạo vô cương', 'phamgioi', '.panel', 'Đối chiếu lộ trình Phàm Giới và chọn mục tiêu tiếp theo. Xem các tầng Vấn Đạo Tháp hoặc nội dung cao hơn khi đã đủ điều kiện.']
];

const CHAPTERS = [
  ['Cảnh giới tu luyện', 'realms', 'Cảnh giới chia thành các tầng. Trang Tu luyện cho biết yêu cầu tầng kế tiếp, vật liệu và phần chuẩn bị. Luồng đột phá có khảo nghiệm khi cảnh giới yêu cầu.'],
  ['Chỉ số nhân vật', 'character', 'Sinh lực và linh lực là HP và MP. Mục Nhân vật cho biết công kích, phòng ngự, tốc độ và nguồn cộng chỉ số.'],
  ['Công pháp và kỹ năng', 'dao', 'Tu đạo quản lý công pháp, ngộ đạo và kỹ năng. Xem điều kiện học, cách kích hoạt và chi phí linh lực của từng kỹ năng.'],
  ['Trang bị và phẩm chất', 'equipment', 'Kiểm tra phẩm chất, yêu cầu và hiệu ứng từng món. Cường hóa, tinh luyện và khảm ngọc dùng nguyên liệu riêng tại Lò Rèn Thần Khí.'],
  ['Quái vật và Boss', 'combat', 'Kiểm tra bản đồ và danh sách kẻ địch ở khu vực hiện tại. Mở chi tiết đối thủ để xem chỉ số, kỹ năng và chiến lợi phẩm.'],
  ['Tỷ lệ rơi vật phẩm', 'combat', 'Mở chi tiết đối thủ và xem bảng rơi nếu có. Chiến lợi phẩm tùy đối thủ, độ khó và luật của từng hoạt động.'],
  ['Đan dược và luyện đan', 'professions', 'Xem đan phương trong Bách Nghệ. Khi đã có đan dược, mở chi tiết trong túi để kiểm tra mục đích, phẩm cấp và điều kiện sử dụng.'],
  ['Linh thú', 'companions', 'Xem thu phục, xuất chiến và thám hiểm trong Linh Thú & Trận. Linh thú đang thám hiểm chưa thể xuất chiến.'],
  ['Động phủ', 'domicile', 'Động Phủ Thiên Cơ có công trình hỗ trợ tu hành, sản xuất và đồng hành. Xem phí cùng hiệu quả trước khi nâng cấp.'],
  ['Tài nguyên và tiền tệ', 'market', 'Linh thạch dùng trong giao dịch và nhiều hoạt động. Kiểm tra phí giao dịch, số dư và yêu cầu nguyên liệu trước khi xác nhận.'],
  ['Túi đồ và kho chứa', 'bag', 'Túi đồ chứa vật phẩm, nguyên liệu và trang bị. Lọc theo nhóm hoặc mở chi tiết để xem số lượng, phẩm chất và cách sử dụng.'],
  ['Hệ thống tự động', 'automation', 'Thiên Cơ Tự Vận điều phối các tác vụ theo ưu tiên và ngân sách. Đọc lý do tạm dừng nếu tác vụ chưa đủ điều kiện.'],
  ['Những câu hỏi thường gặp', 'settings', 'Mở lại Tiên Lộ Chỉ Nam trong Cẩm nang tu tiên. Dùng chức năng xuất JSON để sao lưu nhân vật hoặc chuyển sang thiết bị khác.']
];

const NORMALIZE = /\p{M}/gu;
function searchKey(text) {
  return text.toLocaleLowerCase('vi').normalize('NFD').replace(NORMALIZE, '').replaceAll('đ', 'd');
}

export function guideChapters(query) {
  const terms = searchKey(query.slice(0, 120)).trim().split(/\s+/);
  return CHAPTERS.filter(([title, , body]) => {
    const key = searchKey(title + ' ' + body);
    return terms.every(term => key.includes(term));
  });
}

function button(command, label, primary = false, disabled = false) {
  return '<button type="button" class="btn ' + (primary ? 'primary' : 'secondary') + '" data-act="guide:' + command + '"' + (disabled ? ' disabled' : '') + '>' + label + '</button>';
}

function handbookResults(query) {
  const matches = guideChapters(query);
  return '<p class="muted" role="status">' + (matches.length ? matches.length + ' chuyên mục' : 'Không tìm thấy chuyên mục phù hợp.') + '</p>' +
    '<div class="guide-chapters">' + matches.map(([title, route, text]) => '<article class="panel guide-card"><h2>' + title + '</h2><p>' + text + '</p><button type="button" class="textlink" data-nav="' + route + '">Mở tính năng <span aria-hidden="true">↗</span></button></article>').join('') + '</div>';
}

export function createImmortalGuide({get, pref, setPref, refresh, go, page, root}) {
  const key = id => 'immortal-guide-v1:' + id;
  let characterId, progress, query = '', marker, locate = false;

  function state() {
    const id = get()?.id;
    if (characterId !== id) {
      characterId = id;
      const [mode, value] = (id ? pref(key(id)) : '').split(':');
      const step = Number(value);
      progress = {
        mode: ['welcome', 'active', 'paused', 'done'].includes(mode) ? mode : 'paused',
        step: Number.isInteger(step) && step >= 0 && step < STEPS.length ? step : 0
      };
      locate = false;
    }
    return progress ?? {mode: 'paused', step: 0};
  }

  function save(mode, step) {
    if (!characterId) return;
    progress = {mode, step};
    setPref(key(characterId), mode + ':' + step);
  }

  function panel(route) {
    if (!get()) return '';
    const {mode, step} = state();
    if (mode === 'welcome' && route === 'overview') {
      return '<section class="panel guide-panel guide-welcome" aria-labelledby="guide-heading"><h2 id="guide-heading">Tiên Lộ Chỉ Nam</h2><p>' + WELCOME + '</p><div class="guide-actions">' + button('resume', 'Bắt đầu hướng dẫn', true) + button('pause', 'Tự do khám phá') + button('book', 'Xem toàn bộ cẩm nang') + '</div></section>';
    }
    if (mode !== 'active') return '';
    const [title, , , text] = STEPS[step];
    return '<section class="panel guide-panel" aria-labelledby="guide-heading"><div class="guide-progress"><span>Bước ' + (step + 1) + ' / ' + STEPS.length + '</span><progress aria-label="Tiến độ hướng dẫn" max="' + STEPS.length + '" value="' + (step + 1) + '"></progress></div>' +
      '<div aria-live="polite"><h2 id="guide-heading" tabindex="-1">' + title + '</h2><p>' + text + '</p></div><div class="guide-actions">' +
      button('locate', '↓ Chỉ vị trí') + button('back', 'Quay lại', false, step === 0) + button('next', step === STEPS.length - 1 ? 'Hoàn thành' : 'Tiếp tục', true) +
      button('skip', 'Bỏ qua bước', false, step === STEPS.length - 1) + button('pause', 'Tạm dừng') + '</div></section>';
  }

  function handbook() {
    const {mode, step} = state();
    const resume = get() && mode !== 'active'
      ? button('resume', mode === 'done' ? 'Xem lại hướng dẫn' : step ? 'Tiếp tục Tiên Lộ Chỉ Nam' : 'Bắt đầu Tiên Lộ Chỉ Nam', true)
      : '';
    return '<section class="panel guide-panel guide-search"><label for="guide-query">Tìm trong cẩm nang</label><input id="guide-query" type="search" placeholder="Ví dụ: luyện đan, sinh lực" maxlength="120" autocomplete="off">' + resume +
      '</section><div data-guide-results>' + handbookResults(query) + '</div>';
  }

  function sync() {
    const {mode, step} = state();
    const app = root();
    const input = app.querySelector('#guide-query');
    if (input && input.value !== query) input.value = query;
    const [, route, selector] = STEPS[step];
    const target = mode === 'active' && page() === route
      ? app.querySelector('main ' + selector) ?? app.querySelector('main .pagehead')
      : null;
    if (marker !== target) {
      marker?.classList.remove('guide-target');
      marker = target;
    }
    if (!target) return;
    target.classList.add('guide-target');
    if (!locate) return;
    locate = false;
    requestAnimationFrame(() => {
      if (marker !== target || !target.isConnected) return;
      target.setAttribute('tabindex', '-1');
      target.focus({preventScroll: true});
      target.scrollIntoView({block: 'start', behavior: 'instant'});
    });
  }

  function input(element) {
    if (element.id !== 'guide-query') return;
    query = element.value;
    const results = root().querySelector('[data-guide-results]');
    if (results) results.innerHTML = handbookResults(query);
  }

  function handle(command) {
    if (!command.startsWith('guide:')) return false;
    const {mode, step} = state();
    if (!characterId) return true;
    if (command === 'guide:book') {
      save('paused', step);
      go('handbook');
      return true;
    }
    if (command === 'guide:locate') {
      locate = true;
      const route = STEPS[step][1];
      if (page() === route) sync();
      else go(route);
      return true;
    }
    if (command === 'guide:resume') save('active', mode === 'done' ? 0 : step);
    if (command === 'guide:pause') save('paused', step);
    if (command === 'guide:back') save('active', Math.max(0, step - 1));
    if (command === 'guide:next' || command === 'guide:skip') {
      if (step === STEPS.length - 1) save('done', step);
      else save('active', step + 1);
    }
    refresh();
    const focus = command === 'guide:pause' ? 'main h1' : '#guide-heading';
    const heading = root().querySelector(focus);
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({preventScroll: true});
    }
    return true;
  }

  return {panel, handbook, sync, input, handle, created: id => setPref(key(id), 'welcome:0')};
}
