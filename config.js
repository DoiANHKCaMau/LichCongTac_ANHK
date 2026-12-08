/* ===== CẤU HÌNH TRANG KHỞI ĐỘNG LCT-ANHK_CM – chỉ sửa file này ===== */
// 1) Link /exec của ứng dụng Apps Script (Triển khai → Quản lý các bản triển khai)
var APP_URL = 'https://script.google.com/macros/s/AKfycbydEXlFVnT3xHKuSsFtJ8ektv0g8vJuDxSOuMMH3v4XWV8T3xlImq8tcvZzuQgw-3Jc/exec';
// 2) 'nhung' = mở ứng dụng bên trong trang (có thông báo đẩy, số trên biểu tượng); 'chuyen' = mở thẳng link (không có thông báo đẩy)
var CHE_DO = 'nhung';
// 3) Thông báo đẩy (không bắt buộc): dán cấu hình Firebase (Project settings → General → Your apps → Web app → Config)
var FIREBASE_CONFIG = null;   // VD: { apiKey: '...', authDomain: '...', projectId: '...', messagingSenderId: '...', appId: '...' }
// 4) Khóa VAPID (Project settings → Cloud Messaging → Web Push certificates → Key pair)
var VAPID_KEY = '';
