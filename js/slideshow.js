/**
/* ========== RESET & BASE ========== */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html, body {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #000;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  color: #eee;
  user-select: none;
  -webkit-user-select: none;
}

/* ========== SLIDESHOW CONTAINER ========== */
#slideshow-container {
  position: fixed;
  inset: 0;
  background: #000;
  z-index: 1;
  overflow: hidden;
}

.slide-layer {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  will-change: opacity, transform;
  background: #000;
}

.slide-layer.active {
  opacity: 1;
  z-index: 2;
}

.slide-layer.next {
  z-index: 1;
}

/* Ảnh thật bên trong layer – mặc định contain (full ảnh, không cắt) */
.slide-layer img {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  object-position: center;
  display: block;
  pointer-events: none;
  will-change: transform;
}

/* Khi dùng cover / fill vẫn cần full kích thước container */
.slide-layer img.fit-cover,
.slide-layer img.fit-fill {
  width: 100%;
  height: 100%;
}

/* Loading overlay */
#loading-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.75);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 10;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s;
}

#loading-overlay.show {
  opacity: 1;
  pointer-events: auto;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid rgba(255,255,255,0.2);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Offline overlay – chữ đủ lớn để đọc từ xa */
#offline-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 15;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.4s ease;
}

#offline-overlay.show {
  opacity: 1;
}

.offline-box {
  text-align: center;
  padding: 28px 40px;
  background: rgba(20, 20, 25, 0.88);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  max-width: 90%;
}

.offline-icon {
  font-size: 3rem;
  margin-bottom: 12px;
  opacity: 0.85;
}

.offline-title {
  font-size: 2rem;
  font-weight: 600;
  color: #fff;
  margin-bottom: 10px;
  letter-spacing: 0.02em;
}

.offline-sub {
  font-size: 1.15rem;
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.4;
}

@media (max-width: 600px) {
  .offline-title { font-size: 1.5rem; }
  .offline-sub { font-size: 1rem; }
  .offline-icon { font-size: 2.4rem; }
}

/* ========== CONTROL PANEL ========== */
#control-panel {
  position: fixed;
  top: 0;
  right: 0;
  /* chứa nút scroll absolute */
  width: min(420px, 100%);
  height: 100%;
  height: 100vh;
  height: 100dvh;
  max-height: 100vh;
  max-height: 100dvh;
  background: rgba(20, 20, 25, 0.96);
  backdrop-filter: blur(12px);
  z-index: 100;
  display: flex;
  flex-direction: column;
  transform: translateX(0);
  transition: transform 0.35s ease, opacity 0.35s ease;
  overflow: hidden;
}

#control-panel.hidden {
  transform: translateX(100%);
  opacity: 0;
  pointer-events: none;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.panel-header h1 {
  font-size: 1.15rem;
  font-weight: 600;
}

.panel-body {
  flex: 1 1 auto;
  min-height: 0;
  /* Chiều cao tường minh – WebView/TV hay hỏng flex scroll */
  height: calc(100vh - 58px);
  height: calc(100dvh - 58px);
  max-height: calc(100vh - 58px);
  max-height: calc(100dvh - 58px);
  overflow-y: scroll !important;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  padding: 16px 20px 72px;
  touch-action: pan-y;
  cursor: grab;
}

.panel-body.is-dragging {
  cursor: grabbing;
  user-select: none;
}

.panel-body::-webkit-scrollbar {
  width: 12px;
}
.panel-body::-webkit-scrollbar-track {
  background: rgba(255,255,255,0.08);
}
.panel-body::-webkit-scrollbar-thumb {
  background: rgba(160,210,255,0.55);
  border-radius: 6px;
  border: 2px solid transparent;
  background-clip: padding-box;
}
.panel-body::-webkit-scrollbar-thumb:hover {
  background: rgba(160,210,255,0.85);
  background-clip: padding-box;
}

/* Nút cuộn ▲ ▼ – luôn dùng được trên TV / chuột lỗi wheel */
.panel-scroll-btns {
  position: absolute;
  right: 8px;
  top: 58px;
  z-index: 110;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

#control-panel {
  /* absolute children for scroll btns */
}

.btn-scroll {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.25);
  background: rgba(40, 50, 70, 0.95);
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  line-height: 1;
  padding: 0;
}
.btn-scroll:hover {
  background: rgba(80, 120, 180, 0.95);
}

.section {
  margin-bottom: 28px;
}

.section h2 {
  font-size: 0.95rem;
  font-weight: 600;
  margin-bottom: 12px;
  color: #a0d2ff;
}

.input-group {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

input[type="text"],
input[type="password"],
input[type="number"],
select {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid rgba(255,255,255,0.18);
  border-radius: 8px;
  background: rgba(255,255,255,0.07);
  color: #fff;
  font-size: 0.95rem;
  outline: none;
}

input:focus, select:focus {
  border-color: #4a9eff;
}

.btn {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  background: rgba(255,255,255,0.12);
  color: #fff;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.2s;
  white-space: nowrap;
}

.btn:hover, .btn:focus {
  background: rgba(255,255,255,0.22);
}

.btn-primary {
  background: #2b6cb0;
  width: 100%;
  margin-bottom: 10px;
  font-weight: 600;
}

.btn-primary:hover {
  background: #3182ce;
}

.btn-secondary {
  background: rgba(255,80,80,0.25);
}

.btn-icon {
  background: transparent;
  border: none;
  color: #ccc;
  font-size: 1.3rem;
  cursor: pointer;
  padding: 4px 8px;
}

.source-list {
  list-style: none;
  margin-top: 8px;
}

.source-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: rgba(255,255,255,0.06);
  border-radius: 8px;
  margin-bottom: 6px;
  font-size: 0.88rem;
  word-break: break-all;
}

.source-list li .remove {
  background: transparent;
  border: none;
  color: #ff6b6b;
  cursor: pointer;
  font-size: 1.1rem;
  padding: 0 6px;
}

.hint {
  font-size: 0.8rem;
  color: #999;
  margin-top: 6px;
  line-height: 1.4;
}

.hint a {
  color: #6eb6ff;
}

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  gap: 12px;
}

.setting-row label {
  font-size: 0.9rem;
  flex: 1;
}

.setting-row input[type="number"],
.setting-row select {
  width: 140px;
  flex: none;
}

.setting-row input[type="checkbox"] {
  width: 18px;
  height: 18px;
  margin-right: 8px;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* Floating gear – hiện khi phát hiện di chuyển chuột */
.btn-floating {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: rgba(30,30,40,0.9);
  border: 1px solid rgba(255,255,255,0.2);
  color: #fff;
  font-size: 1.4rem;
  cursor: pointer;
  z-index: 90;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.25s ease;
  backdrop-filter: blur(8px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.35);
}

.btn-floating.gear-visible {
  opacity: 1;
  pointer-events: auto;
}


/* Status bar */
#status-bar {
  position: fixed;
  bottom: 12px;
  left: 12px;
  font-size: 0.75rem;
  color: rgba(255,255,255,0.5);
  z-index: 5;
  pointer-events: none;
  max-width: 60%;
}

/* ========== FULLSCREEN / IDLE STATE ========== */
body.idle #control-panel,
body.idle .btn-floating {
  opacity: 0 !important;
  pointer-events: none !important;
}

body.idle #status-bar {
  opacity: 0;
}

/* ========== RESPONSIVE ========== */
@media (max-width: 480px) {
  #control-panel {
    width: 100%;
  }
}

/* ========== EVENT OVERLAY – iframe full màn hình 16:9 ========== */
.event-overlay {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  align-items: center;
  justify-content: center;
  /* Nền tối mờ phía sau iframe */
  background: rgba(0, 0, 0, 0.72);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.5s ease;
}

.event-overlay.show {
  opacity: 1;
  pointer-events: auto;
}

/*
 * iframe chiếm toàn bộ màn hình theo tỷ lệ 16:9.
 * Dùng kỹ thuật: width = 100vw, height tính từ width × (9/16),
 * nhưng nếu màn hình cao hơn → giới hạn height = 100vh và width tính ngược.
 * Kết quả: luôn full màn hình, đúng tỷ lệ, không bị crop.
 */
.event-iframe {
  display: block;
  border: none;
  background: transparent;

  /* Chiều rộng ưu tiên 100vw, nhưng không được cao hơn 100vh */
  width: min(100vw, calc(100vh * 16 / 9));
  height: min(100vh, calc(100vw * 9 / 16));

  /* Bo góc nhẹ + đổ bóng cho đẹp */
  border-radius: 0;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.6);
}

/* ========== PANEL FOOTER (mobile) ========== */
.panel-footer-actions {
  display: none;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid rgba(255,255,255,0.12);
  background: rgba(18, 18, 24, 0.98);
  flex-shrink: 0;
}
.panel-footer-actions .btn {
  flex: 1;
  margin: 0;
}

@media (max-width: 768px) {
  #control-panel {
    width: 100%;
    max-width: 100%;
  }
  .panel-body {
    height: calc(100dvh - 58px - 64px);
    max-height: calc(100dvh - 58px - 64px);
    padding-bottom: 24px;
  }
  .panel-footer-actions {
    display: flex;
  }
  .setting-row input,
  .setting-row select {
    min-height: 44px;
    font-size: 16px;
  }
  .btn {
    min-height: 44px;
    font-size: 1rem;
  }
}

/* ========== HOUR CHIME – báo giờ tròn, full màn hình, kiểu C (nền kem, viền vàng như frame thiệp) ========== */
.hour-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;               /* trên event-overlay (80), nút bánh răng (90), panel (100) */
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fdfaf4;
  background: radial-gradient(ellipse at 50% 35%, #ffffff 0%, #fdfaf4 55%, #f6ecd6 100%);
  color: #5c4a28;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  cursor: none;
  /* ẩn hẳn sau khi fade-out xong để không tốn render */
  transition: opacity 0.4s ease, visibility 0s linear 0.4s;
}

.hour-overlay.show {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition: opacity 0.4s ease, visibility 0s linear 0s;
}

/* Viền vàng đôi giống frame sinh nhật / cưới */
.hour-overlay::before {
  content: "";
  position: absolute;
  inset: 1.2vmin;
  border: 0.6vmin solid #c9a227;
  border-radius: 1.2vmin;
  box-shadow: 0 0 0 0.28vmin #fffbee;
  pointer-events: none;
}
.hour-overlay::after {
  content: "";
  position: absolute;
  inset: 2.6vmin;
  border: 0.18vmin solid rgba(201, 162, 39, 0.45);
  border-radius: 0.6vmin;
  pointer-events: none;
}

.hc-inner {
  position: relative;
  z-index: 1;
  text-align: center;
  max-width: 100%;
  padding: 0 6vmin;
}

/* Giờ: số rất lớn, vàng gold đậm trên nền kem */
.hc-time {
  font-size: 30vmin;                       /* dự phòng cho WebView cũ */
  font-size: min(36vmin, 28vw);
  font-weight: 800;
  line-height: 0.95;
  letter-spacing: 0.02em;
  font-variant-numeric: lining-nums tabular-nums;
  color: #b8891a;
}

@supports ((-webkit-background-clip: text) or (background-clip: text)) {
  .hc-time {
    background: linear-gradient(175deg, #d4a020 0%, #b8891a 45%, #7a5c08 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    -webkit-text-fill-color: transparent;
  }
}

.hc-rule {
  width: min(60%, 80vmin);
  height: 0.3vmin;
  min-height: 2px;
  margin: 3vmin auto 2.6vmin;
  background: linear-gradient(90deg, transparent, #c9a227, transparent);
}

/* Thứ */
.hc-dow {
  font-size: 6vmin;
  font-size: min(8vmin, 6vw);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.04em;
  color: #8a6912;
}

/* Ngày tháng năm dương lịch: to */
.hc-solar {
  margin-top: 0.6vmin;
  font-size: 8vmin;
  font-size: min(10.5vmin, 7.6vw);
  font-weight: 800;
  line-height: 1.2;
  color: #5c4a28;
}

/* Âm lịch */
.hc-lunar {
  margin-top: 1.8vmin;
  font-size: 5vmin;
  font-size: min(7vmin, 5vw);
  font-weight: 700;
  line-height: 1.3;
  color: #7d6638;
}
