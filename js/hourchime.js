/**
 * hourchime.js – Báo giờ tròn (mỗi giờ từ 00:00 đến 23:00)
 *
 * Luồng:
 *   - Đúng phút :00 → hiện overlay full màn hình (ngày giờ dương lịch + âm lịch).
 *   - Sang phút :01 → tắt overlay, các lớp bên dưới chạy tiếp.
 *
 * Nguyên tắc (tránh lỗi chồng lớp):
 *   1. Báo giờ là lớp riêng ở trên cùng (#hour-overlay, z-index 200).
 *      KHÔNG ẩn / sửa DOM / sửa class của ảnh hay thiệp sự kiện.
 *   2. Khi hiện: ĐÓNG BĂNG đồng hồ của thiệp (EventCards.pauseForChime) và
 *      của ảnh đang đứng yên (Slideshow.pauseForChime). Transition của ảnh
 *      đang chạy KHÔNG bị đụng, nó tự xong dưới lớp che.
 *   3. Khi tắt: trả quyền lại cho ĐÚNG MỘT lớp (thiệp nếu thiệp đang đóng
 *      băng, ngược lại là ảnh). Còn dưới SKIP_BELOW_MS thì bỏ phần còn lại
 *      và chạy bước kế tiếp ngay.
 *   4. Kích hoạt theo TRẠNG THÁI thời gian (phút === 0), không phải sự kiện
 *      một lần → reload trang giữa phút vẫn tự hiện lại đúng phần còn lại.
 *
 * Giờ lấy từ GAS (?action=time), quy đổi UTC+7 cố định → không phụ thuộc
 * múi giờ / đồng hồ của box. Lịch âm tính trực tiếp bằng JS (chạy offline).
 *
 * Thử nhanh (console): HourChime.test(20)  → hiện 20 giây rồi tự tắt.
 *                      HourChime.info()    → xem trạng thái đồng bộ giờ.
 */
/* ═══════════════════════════════════════════════════════════════
 * BẢNG NGÀY LỄ – SỬA Ở ĐÂY để thêm / bớt ngày lễ
 *
 * Vào ngày lễ, màn hình báo giờ hiện thêm lời chúc to (giờ thu nhỏ lại) và
 * hiện lâu hơn: HOUR_CHIME_HOLIDAY_MINUTES phút (ngày thường chỉ 1 phút).
 *
 * Mỗi ngày lễ là một dòng { ... }, các dòng cách nhau bằng dấu phẩy:
 *   cal      : 'solar' = dương lịch, 'lunar' = âm lịch
 *   month    : tháng (theo lịch đã chọn ở cal)
 *   day      : ngày. Riêng âm lịch: 0 = NGÀY CUỐI THÁNG (dùng cho Giao thừa vì
 *              ngày cuối tháng Chạp có năm 29, có năm 30 ngày)
 *   fromHour : (tuỳ chọn) chỉ hiện từ giờ này trở đi trong ngày đó (0–23).
 *              Ví dụ 20 = chỉ hiện từ 20:00 tối. Bỏ trống = hiện cả ngày.
 *   theme    : 'red' = nền đỏ chữ vàng, 'cream' = nền kem viền vàng
 *   badge    : nhãn nhỏ trên cùng, ví dụ 'Mùng 1 Tết' (để '' nếu không cần)
 *   greet    : dòng lời chúc, ví dụ 'Chúc Mừng Năm Mới'
 *   big      : dòng chữ lớn nhất. Tự điền được:
 *                {nam}      → năm dương lịch hôm nay          (vd 2027)
 *                {nam+1}    → năm dương lịch sau              (vd 2027 vào ngày 31/12/2026)
 *                {canchi}   → Can Chi của năm âm lịch         (vd Đinh Mùi)
 *                {canchi+1} → Can Chi của năm âm lịch sau     (dùng cho Giao thừa)
 *   minutes  : (tuỳ chọn) số phút hiện riêng cho ngày lễ này, bỏ trống = mặc định
 *
 * Nếu hai dòng cùng khớp một lúc thì dòng ĐỨNG TRÊN được dùng.
 * Tháng nhuận âm lịch không tính là ngày lễ (Tết không bao giờ rơi vào tháng nhuận).
 *
 * Kiểm tra (console):  HourChime.checkHoliday('2027-02-05', 20)    ← ngày, và giờ (tuỳ chọn)
 * Xem thử giao diện:   HourChime.test(20, '2027-02-05', 20)         ← 20 giây, ngày, giờ giả lập
 * ═══════════════════════════════════════════════════════════════ */
var HOUR_CHIME_HOLIDAY_MINUTES = 2;

var HOUR_CHIME_HOLIDAYS = [
  /* ── Tết Dương lịch ── */
  { cal: 'solar', month: 12, day: 31, fromHour: 20, theme: 'red', badge: 'Giao Thừa',      greet: 'Tiễn Năm Cũ',        big: 'Đón Năm {nam+1}' },
  { cal: 'solar', month: 1,  day: 1,                theme: 'red', badge: 'Tết Dương Lịch', greet: 'Chúc Mừng Năm Mới',  big: '{nam}' },

  /* ── Tết Nguyên Đán (âm lịch) ── */
  { cal: 'lunar', month: 12, day: 0,  fromHour: 20, theme: 'red', badge: 'Giao Thừa',      greet: 'Tiễn Năm Cũ',        big: 'Đón Xuân {canchi+1}' },
  { cal: 'lunar', month: 1,  day: 1,                theme: 'red', badge: 'Mùng 1 Tết',     greet: 'Chúc Mừng Năm Mới',  big: 'Xuân {canchi}' },
  { cal: 'lunar', month: 1,  day: 2,                theme: 'red', badge: 'Mùng 2 Tết',     greet: 'Chúc Mừng Năm Mới',  big: 'Xuân {canchi}' },
  { cal: 'lunar', month: 1,  day: 3,                theme: 'red', badge: 'Mùng 3 Tết',     greet: 'Chúc Mừng Năm Mới',  big: 'Xuân {canchi}' }
];

var HourChime = {

  /* ── Hằng số ── */
  TZ_OFFSET_MS: 7 * 3600 * 1000,      // Việt Nam UTC+7
  SKIP_BELOW_MS: 30 * 1000,           // còn dưới mức này khi tắt giờ → bỏ, chạy bước kế (dùng chung ảnh + thiệp)
  SYNC_INTERVAL_MS: 5 * 60 * 1000,    // đồng bộ lại giờ GAS mỗi 5 phút
  SYNC_SAMPLES: 3,                    // lấy 3 mẫu, chọn mẫu có độ trễ thấp nhất
  GOOD_RTT_MS: 4000,                  // mẫu có RTT lớn hơn mức này chỉ dùng khi chưa từng đồng bộ
  FADE_MS: 400,                       // khớp transition trong CSS
  HOLIDAYS: HOUR_CHIME_HOLIDAYS,      // bảng ngày lễ (sửa ở đầu file)

  /* ── Trạng thái ── */
  offsetMs: 0,            // giờ chuẩn = Date.now() + offsetMs
  synced: false,
  lastRttMs: null,
  active: false,          // báo giờ đang chiếm màn hình (từ lúc hiện đến khi tắt xong và đã trả quyền)
  shown: false,           // đang ở trạng thái "hiện" (false khi đang fade-out)
  started: false,
  testUntil: 0,
  testDate: null,          // ngày giả lập khi thử (chỉ dùng cho HourChime.test)
  _hdKey: null,           // cache theo ngày: các dòng ngày lễ khớp ngày đó
  _hdRows: null,
  slideshowRef: null,
  els: null,
  tickTimer: null,
  syncTimer: null,
  finishTimer: null,
  _syncing: false,

  DOW: ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'],
  CAN: ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'],
  CHI: ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'],

  /* ═══════════════════════ KHỞI ĐỘNG ═══════════════════════ */

  init: function (slideshow) {
    if (this.started) return;
    this.slideshowRef = slideshow || null;

    var root = document.getElementById('hour-overlay');
    if (!root) {
      console.warn('HourChime: thiếu #hour-overlay trong index.html – tắt tính năng báo giờ');
      return;
    }
    this.els = {
      root: root,
      badge: document.getElementById('hc-badge'),
      greet: document.getElementById('hc-greet'),
      big: document.getElementById('hc-big'),
      time: document.getElementById('hc-time'),
      dow: document.getElementById('hc-dow'),
      solar: document.getElementById('hc-solar'),
      lunar: document.getElementById('hc-lunar')
    };

    this.started = true;
    var self = this;
    this.syncTime();
    this.syncTimer = setInterval(function () { self.syncTime(); }, this.SYNC_INTERVAL_MS);
    this.scheduleTick();
  },

  /* ═══════════════════════ GIỜ CHUẨN ═══════════════════════ */

  nowMs: function () {
    return Date.now() + this.offsetMs;
  },

  /**
   * Ngày giờ hệ thống hiện tại (giờ Việt Nam, đồng bộ từ GAS). Các module khác (thiệp, Telegram)
   * dùng hàm này thay cho đồng hồ box. key có dạng 'năm-tháng-ngày' (không đệm số 0).
   * synced = false nghĩa là chưa đồng bộ được với GAS (đang dùng tạm đồng hồ box, quy đổi UTC+7).
   */
  today: function () {
    var p = this.vnParts(this.nowMs());
    return {
      year: p.year, month: p.month, day: p.day,
      hour: p.hour, minute: p.minute, second: p.second,
      key: p.year + '-' + p.month + '-' + p.day,
      synced: this.synced
    };
  },

  /** Ngày hệ thống đã đổi so với ngày thiệp đang dùng → chọn lại thiệp của hôm nay */
  syncEventDay: function () {
    if (typeof EventCards === 'undefined' || !EventCards.refreshForToday || EventCards._dayKey === null) return;
    var p = this.vnParts(this.nowMs());
    if (EventCards._dayKey === p.month + '-' + p.day) return;
    EventCards.refreshForToday();
  },

  /** Tách giờ Việt Nam từ epoch ms (cộng cố định 7h rồi đọc bằng getUTC*) */
  vnParts: function (ms) {
    var t = new Date(ms + this.TZ_OFFSET_MS);
    return {
      year:   t.getUTCFullYear(),
      month:  t.getUTCMonth() + 1,
      day:    t.getUTCDate(),
      dow:    t.getUTCDay(),
      hour:   t.getUTCHours(),
      minute: t.getUTCMinutes(),
      second: t.getUTCSeconds()
    };
  },

  /** Gọi GAS ?action=time một lần. cb(err, { offset, rtt }) */
  fetchServerNow: function (cb) {
    var url = (typeof APP_CONFIG !== 'undefined' && APP_CONFIG.GAS_URL) ? APP_CONFIG.GAS_URL : '';
    if (!url || url.indexOf('DÁN_URL_GAS') !== -1) { cb(new Error('Chưa cấu hình GAS_URL')); return; }

    var timeout = (APP_CONFIG && APP_CONFIG.GAS_TIMEOUT) || 15000;
    var finished = false;
    var t0 = Date.now();
    var full = url + (url.indexOf('?') >= 0 ? '&' : '?') + 'action=time&_t=' + t0;

    var timer = setTimeout(function () { finish(new Error('timeout')); }, timeout);

    function finish(err, data) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      if (err) { cb(err); return; }
      var t1 = Date.now();
      if (!data || data.ok !== true || typeof data.now !== 'number') {
        cb(new Error('Phản hồi giờ không hợp lệ'));
        return;
      }
      cb(null, { offset: data.now - (t0 + t1) / 2, rtt: t1 - t0 });
    }

    if (typeof fetch === 'function') {
      fetch(full, { method: 'GET', redirect: 'follow', cache: 'no-store' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (data) { finish(null, data); })
        .catch(function (err) { finish(err); });
    } else {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', full, true);
      xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300) {
          try { finish(null, JSON.parse(xhr.responseText)); }
          catch (e) { finish(new Error('JSON không hợp lệ')); }
        } else finish(new Error('HTTP ' + xhr.status));
      };
      xhr.onerror = function () { finish(new Error('Lỗi mạng')); };
      xhr.send();
    }
  },

  /** Đồng bộ giờ: lấy vài mẫu, chọn mẫu có RTT thấp nhất. Lỗi → giữ offset cũ. */
  syncTime: function () {
    if (this._syncing) return;
    this._syncing = true;
    var self = this;
    var best = null;
    var left = this.SYNC_SAMPLES;

    function done() {
      self._syncing = false;
      if (best && (best.rtt <= self.GOOD_RTT_MS || !self.synced)) {
        self.offsetMs = best.offset;
        self.lastRttMs = best.rtt;
        self.synced = true;
      }
      try { self.check(); } catch (e) { console.error('HourChime check', e); }
      // Chưa có giờ chuẩn lần nào (mạng / GAS chưa sẵn sàng lúc mở máy) → thử lại sau 15 giây
      if (!self.synced) setTimeout(function () { self.syncTime(); }, 15000);
    }

    function one() {
      self.fetchServerNow(function (err, sample) {
        if (!err && sample && (!best || sample.rtt < best.rtt)) best = sample;
        left--;
        if (left > 0) setTimeout(one, 300);
        else done();
      });
    }

    one();
  },

  /* ═══════════════════════ VÒNG KIỂM TRA MỖI GIÂY ═══════════════════════ */

  scheduleTick: function () {
    var self = this;
    var delay = 1000 - (this.nowMs() % 1000) + 10;   // canh đúng đầu giây của giờ chuẩn
    if (delay < 50) delay = 50;
    this.tickTimer = setTimeout(function () { self.tick(); }, delay);
  },

  tick: function () {
    try { this.check(); } catch (e) { console.error('HourChime tick', e); }
    this.scheduleTick();
  },

  check: function () {
    if (!this.started) return;
    this.syncEventDay();
    var p = this.vnParts(this.nowMs());
    var testing = this.testUntil && Date.now() < this.testUntil;
    if (this.testUntil && !testing) { this.testUntil = 0; this.testDate = null; }
    if (testing && this.testDate) p = this.withDate(p, this.testDate);

    // Ngày thường hiện 1 phút (phút :00); ngày lễ hiện HOLIDAY_MINUTES phút (:00 đến :02 nếu 3 phút)
    var hol = this.holidayFor(p);
    var minutes = hol ? (Number(hol.minutes) || HOUR_CHIME_HOLIDAY_MINUTES) : 1;
    var want = testing || p.minute < minutes;
    if (want) {
      if (!this.shown) this.show(p);
    } else if (this.shown) {
      this.hide();
    }
  },

  /* ═══════════════════════ HIỆN / TẮT ═══════════════════════ */

  show: function (p) {
    var els = this.els;
    if (!els) return;

    this.render(p);
    this.shown = true;

    /* Đang fade-out mà đến lúc phải hiện lại → hủy việc tắt; các lớp dưới vẫn đang đóng băng */
    if (this.finishTimer) { clearTimeout(this.finishTimer); this.finishTimer = null; }

    var firstTime = !this.active;
    this.active = true;                 // đặt TRƯỚC khi đóng băng: guard trong Slideshow dựa vào cờ này

    els.root.classList.add('show');
    els.root.setAttribute('aria-hidden', 'false');

    if (firstTime) {
      try {
        if (typeof EventCards !== 'undefined' && EventCards.pauseForChime) EventCards.pauseForChime();
        if (this.slideshowRef && this.slideshowRef.pauseForChime) this.slideshowRef.pauseForChime();
      } catch (e) {
        console.error('HourChime freeze', e);
      }
    }
  },

  hide: function () {
    var els = this.els;
    if (!els) return;

    this.shown = false;
    els.root.classList.remove('show');
    els.root.setAttribute('aria-hidden', 'true');

    /* Đợi fade-out xong mới trả quyền cho lớp dưới (không để next()/thiệp chạy lộ ra giữa lúc mờ dần) */
    var self = this;
    if (this.finishTimer) clearTimeout(this.finishTimer);
    this.finishTimer = setTimeout(function () { self.finishHide(); }, this.FADE_MS + 30);
  },

  finishHide: function () {
    this.finishTimer = null;
    if (this.shown) return;             // lại được yêu cầu hiện trong lúc chờ
    this.active = false;                // hạ cờ TRƯỚC khi trả quyền

    try {
      /* Thiệp (nếu đang đóng băng) trả quyền trước, rồi đến ảnh.
         Slideshow.resumeAfterChime tự bỏ qua nếu thiệp đang hiển thị. */
      if (typeof EventCards !== 'undefined' && EventCards.resumeAfterChime) EventCards.resumeAfterChime();
      if (this.slideshowRef && this.slideshowRef.resumeAfterChime) this.slideshowRef.resumeAfterChime();
    } catch (e) {
      console.error('HourChime thaw', e);
    }
  },

  /* ═══════════════════════ NỘI DUNG HIỂN THỊ ═══════════════════════ */

  pad: function (n) { return n < 10 ? '0' + n : String(n); },

  canChiYear: function (y) {
    return this.CAN[(y + 6) % 10] + ' ' + this.CHI[(y + 8) % 12];
  },

  /** Tất cả dòng trong bảng khớp với ngày dương (y, m, d), chưa xét giờ. Trả về mảng (có thể rỗng). */
  holidayRows: function (y, m, d) {
    var table = this.HOLIDAYS || [];
    var rows = [];
    var lun = null;
    var lunNext = null;
    for (var i = 0; i < table.length; i++) {
      var h = table[i];
      if (!h) continue;
      if (h.cal === 'lunar') {
        if (!lun) lun = this.lunar.convert(d, m, y, 7);
        if (lun.leap || lun.month !== Number(h.month)) continue;      // tháng nhuận không tính
        if (Number(h.day) === 0) {
          // Ngày cuối tháng âm = ngày mai là mùng 1 của tháng sau
          if (!lunNext) {
            var n = new Date(Date.UTC(y, m - 1, d + 1));
            lunNext = this.lunar.convert(n.getUTCDate(), n.getUTCMonth() + 1, n.getUTCFullYear(), 7);
          }
          if (lunNext.day === 1) rows.push(h);
        } else if (lun.day === Number(h.day)) {
          rows.push(h);
        }
      } else if (Number(h.month) === m && Number(h.day) === d) {
        rows.push(h);
      }
    }
    return rows;
  },

  /** Chọn dòng đầu tiên đã đến giờ hiển thị (fromHour). hour bỏ trống = không xét giờ. */
  pickRow: function (rows, hour) {
    for (var i = 0; i < rows.length; i++) {
      var from = Number(rows[i].fromHour);
      if (hour === undefined || hour === null || !(from > hour)) return rows[i];
    }
    return null;
  },

  /** Ngày lễ khớp (y, m, d) – và giờ hour nếu có. Trả về dòng trong bảng hoặc null. */
  findHoliday: function (y, m, d, hour) {
    return this.pickRow(this.holidayRows(y, m, d), hour);
  },

  /** Ngày lễ đang hiệu lực lúc p (xét cả ngày lẫn giờ). Cache theo ngày vì check() gọi mỗi giây. */
  holidayFor: function (p) {
    var key = p.year + '-' + p.month + '-' + p.day;
    if (this._hdKey !== key || !this._hdRows) {
      var rows = [];
      try { rows = this.holidayRows(p.year, p.month, p.day); }
      catch (e) { console.error('HourChime holiday', e); }
      this._hdKey = key;
      this._hdRows = rows;
    }
    return this.pickRow(this._hdRows, p.hour);
  },

  /** Thay ngày của p bằng ngày giả lập (dùng cho HourChime.test với ngày) */
  withDate: function (p, d) {
    var q = {};
    for (var k in p) { if (p.hasOwnProperty(k)) q[k] = p[k]; }
    q.year = d.year; q.month = d.month; q.day = d.day;
    q.dow = new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay();
    if (typeof d.hour === 'number') q.hour = d.hour;   // giả lập giờ (vd để thử Giao thừa chỉ hiện từ 20:00)
    return q;
  },

  /** Điền {nam}, {canchi}, {canchi+1} vào chữ của ngày lễ */
  fillTokens: function (text, p, lun) {
    var s = String(text === undefined || text === null ? '' : text);
    s = s.replace(/\{nam\+1\}/g, String(p.year + 1));
    s = s.replace(/\{nam\}/g, String(p.year));
    if (lun) {
      s = s.replace(/\{canchi\+1\}/g, this.canChiYear(lun.year + 1));
      s = s.replace(/\{canchi\}/g, this.canChiYear(lun.year));
    }
    return s;
  },

  render: function (p) {
    var els = this.els;
    if (!els) return;

    var lun = null;
    try { lun = this.lunar.convert(p.day, p.month, p.year, 7); }
    catch (e) { console.error('HourChime lunar', e); }

    var hol = this.holidayFor(p);
    var root = els.root;

    if (els.time) els.time.textContent = this.pad(p.hour) + ':' + this.pad(p.minute);

    var dateText = 'ngày ' + this.pad(p.day) + ' tháng ' + this.pad(p.month) + ' năm ' + p.year;

    if (hol) {
      /* ── Ngày lễ: lời chúc to, giờ thu nhỏ ── */
      root.classList.add('holiday');
      root.classList.remove('theme-red');
      if (hol.theme === 'red') root.classList.add('theme-red');

      var big = this.fillTokens(hol.big, p, lun);
      if (els.badge) els.badge.textContent = this.fillTokens(hol.badge, p, lun);
      if (els.greet) els.greet.textContent = this.fillTokens(hol.greet, p, lun);
      if (els.big) {
        els.big.textContent = big;
        els.big.classList.remove('short', 'long');
        if (big.length <= 6) els.big.classList.add('short');       // ví dụ "2027": cỡ chữ rất lớn
        else if (big.length > 14) els.big.classList.add('long');   // dòng dài: thu nhỏ để vừa màn hình
      }
      if (els.dow) els.dow.textContent = '';
      if (els.solar) els.solar.textContent = this.DOW[p.dow] + ', ' + dateText;
    } else {
      /* ── Ngày thường: như cũ ── */
      root.classList.remove('holiday');
      root.classList.remove('theme-red');
      if (els.badge) els.badge.textContent = '';
      if (els.greet) els.greet.textContent = '';
      if (els.big) els.big.textContent = '';

      if (els.dow) {
        // Thứ một dòng riêng, ngày tháng năm to bên dưới
        els.dow.textContent = this.DOW[p.dow];
        if (els.solar) els.solar.textContent = dateText.charAt(0).toUpperCase() + dateText.slice(1);
      } else if (els.solar) {
        els.solar.textContent = this.DOW[p.dow] + ', ' + dateText;   // dự phòng nếu index.html cũ chưa có #hc-dow
      }
    }

    if (els.lunar) {
      els.lunar.textContent = lun
        ? 'Âm lịch: ngày ' + lun.day + ' tháng ' + lun.month + (lun.leap ? ' nhuận' : '') + ' năm ' + this.canChiYear(lun.year)
        : '';
    }
  },

  /* ═══════════════════════ THỬ NHANH / DEBUG ═══════════════════════ */

  /**
   * Hiện báo giờ trong `sec` giây (mặc định 20) với giờ hiện tại, để thử luồng mà không cần chờ giờ tròn.
   * Giả lập NGÀY để xem giao diện ngày lễ:  HourChime.test(20, '2027-02-06')
   * Giả lập cả GIỜ (Giao thừa chỉ hiện từ 20:00): HourChime.test(20, '2027-02-05', 20)
   */
  test: function (sec, dateStr, hour) {
    sec = Number(sec) || 20;
    this.testDate = null;
    if (dateStr) {
      var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(dateStr).trim());
      if (!m) return 'Ngày giả lập phải có dạng YYYY-MM-DD, ví dụ 2027-02-06';
      this.testDate = { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
      if (hour !== undefined && hour !== null && !isNaN(Number(hour))) this.testDate.hour = Number(hour);
    }
    this.testUntil = Date.now() + sec * 1000;
    this._hdKey = null;                 // buộc tính lại ngày lễ theo ngày giả lập
    this.check();
    return 'HourChime test ' + sec + 's' + (dateStr ? ' (ngày ' + dateStr + (this.testDate && typeof this.testDate.hour === 'number' ? ', giờ ' + this.testDate.hour : '') + ')' : '');
  },

  /** Xem ngày (YYYY-MM-DD) và giờ (tuỳ chọn) có phải ngày lễ không, kèm ngày âm lịch tương ứng */
  checkHoliday: function (dateStr, hour) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(dateStr || '').trim());
    if (!m) return 'Dùng dạng YYYY-MM-DD, ví dụ 2027-02-06';
    var y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    var lun = this.lunar.convert(d, mo, y, 7);
    var rows = this.holidayRows(y, mo, d);
    var hasHour = hour !== undefined && hour !== null && !isNaN(Number(hour));
    var hol = this.pickRow(rows, hasHour ? Number(hour) : undefined);
    var out = {
      ngay: dateStr,
      amLich: lun.day + '/' + lun.month + (lun.leap ? ' nhuận' : '') + ' năm ' + this.canChiYear(lun.year),
      ngayLe: hol ? ((hol.badge ? hol.badge + ' – ' : '') + this.fillTokens(hol.greet, { year: y }, lun) + ' – ' + this.fillTokens(hol.big, { year: y }, lun)) : null
    };
    if (rows.length && !hol) out.ghiChu = 'Ngày này có lễ nhưng chỉ hiện từ ' + rows[0].fromHour + ':00 trở đi';
    else if (hol && Number(hol.fromHour) > 0) out.ghiChu = 'Chỉ hiện từ ' + hol.fromHour + ':00 trở đi';
    return out;
  },

  info: function () {
    var p = this.vnParts(this.nowMs());
    return {
      vnTime: this.pad(p.hour) + ':' + this.pad(p.minute) + ':' + this.pad(p.second),
      synced: this.synced,
      offsetMs: Math.round(this.offsetMs),
      lastRttMs: this.lastRttMs,
      active: this.active,
      shown: this.shown,
      holidayToday: (function (self, pp) { var x = self.holidayFor(pp); return x ? (x.badge || x.greet) : null; })(this, p)
    };
  }
};

/* ═══════════════════════════════════════════════════════════════
 * LỊCH ÂM VIỆT NAM (thuật toán Hồ Ngọc Đức, múi giờ +7)
 * Tính offline hoàn toàn. API: HourChime.lunar.convert(dd, mm, yy, tz)
 *   → { day, month, year, leap }  (year = năm âm lịch)
 * ═══════════════════════════════════════════════════════════════ */
HourChime.lunar = (function () {
  var PI = Math.PI;

  function INT(d) { return Math.floor(d); }

  function jdFromDate(dd, mm, yy) {
    var a = INT((14 - mm) / 12);
    var y = yy + 4800 - a;
    var m = mm + 12 * a - 3;
    var jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) {
      jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    }
    return jd;
  }

  function newMoon(k) {
    var T = k / 1236.85;
    var T2 = T * T;
    var T3 = T2 * T;
    var dr = PI / 180;
    var Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 = Jd1 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    var Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    var F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    var C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    var deltat;
    if (T < -11) {
      deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
    } else {
      deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
    }
    return Jd1 + C1 - deltat;
  }

  function sunLongitude(jdn) {
    var T = (jdn - 2451545.0) / 36525;
    var T2 = T * T;
    var dr = PI / 180;
    var M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    var L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    var DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    var L = L0 + DL;
    L = L * dr;
    L = L - PI * 2 * INT(L / (PI * 2));
    return L;
  }

  function getSunLongitude(dayNumber, timeZone) {
    return INT(sunLongitude(dayNumber - 0.5 - timeZone / 24.0) / PI * 6);
  }

  function getNewMoonDay(k, timeZone) {
    return INT(newMoon(k) + 0.5 + timeZone / 24.0);
  }

  function getLunarMonth11(yy, timeZone) {
    var off = jdFromDate(31, 12, yy) - 2415021;
    var k = INT(off / 29.530588853);
    var nm = getNewMoonDay(k, timeZone);
    var sunLong = getSunLongitude(nm, timeZone);
    if (sunLong >= 9) nm = getNewMoonDay(k - 1, timeZone);
    return nm;
  }

  function getLeapMonthOffset(a11, timeZone) {
    var k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    var last = 0;
    var i = 1;
    var arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
    do {
      last = arc;
      i++;
      arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
    } while (arc !== last && i < 14);
    return i - 1;
  }

  function convert(dd, mm, yy, timeZone) {
    var dayNumber = jdFromDate(dd, mm, yy);
    var k = INT((dayNumber - 2415021.076998695) / 29.530588853);
    var monthStart = getNewMoonDay(k + 1, timeZone);
    if (monthStart > dayNumber) monthStart = getNewMoonDay(k, timeZone);

    var a11 = getLunarMonth11(yy, timeZone);
    var b11 = a11;
    var lunarYear;
    if (a11 >= monthStart) {
      lunarYear = yy;
      a11 = getLunarMonth11(yy - 1, timeZone);
    } else {
      lunarYear = yy + 1;
      b11 = getLunarMonth11(yy + 1, timeZone);
    }

    var lunarDay = dayNumber - monthStart + 1;
    var diff = INT((monthStart - a11) / 29);
    var lunarLeap = false;
    var lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
      var leapMonthDiff = getLeapMonthOffset(a11, timeZone);
      if (diff >= leapMonthDiff) {
        lunarMonth = diff + 10;
        if (diff === leapMonthDiff) lunarLeap = true;
      }
    }
    if (lunarMonth > 12) lunarMonth = lunarMonth - 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;

    return { day: lunarDay, month: lunarMonth, year: lunarYear, leap: lunarLeap };
  }

  return { convert: convert };
})();
