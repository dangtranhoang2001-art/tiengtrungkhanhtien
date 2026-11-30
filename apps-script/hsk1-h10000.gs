/**
 * HSK 1 – Đề mẫu H10000 (BTVN) — chỉ nhận bài, không có Bảng vàng
 * Dán toàn bộ đoạn này vào: Google Sheet mới → Tiện ích mở rộng → Apps Script
 * Triển khai: Triển khai → Tùy chọn triển khai mới → Ứng dụng web
 *   - Thực thi dưới dạng: Tôi
 *   - Người có quyền truy cập: Bất kỳ ai
 * Copy link …/exec, dán vào biến SEND_URL trong docs/hsk1-h10000.html
 */
var HEADERS = ["Thời gian nộp","Lớp","Học sinh","Tổng (/200)","Nghe (/100)","Đọc (/100)",
  "Số câu đúng","Thời gian làm","Lần nộp","Chi tiết bài làm"];

function sheet_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sh.getLastRow() === 0 || sh.getRange(1,1).getValue() !== HEADERS[0]) {
    if (sh.getLastRow() > 0) sh.insertRowBefore(1);
    sh.getRange(1,1,1,HEADERS.length).setValues([HEADERS]).setFontWeight("bold").setBackground("#2f5d62").setFontColor("#ffffff");
    sh.setFrozenRows(1);
  }
  return sh;
}
function mmss_(s) { s = Math.round(+s || 0); return Math.floor(s/60) + ":" + ("0" + (s%60)).slice(-2); }

function doPost(e) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var p = e.parameter, sh = sheet_();
    sh.appendRow([new Date(), p.lop || "", p.hoc_sinh || "", +p.tong || 0, +p.nghe || 0, +p.doc || 0,
      "'" + (p.so_cau_dung || ""), mmss_(p.giay), +p.lan_nop || 1, p.chi_tiet || ""]);
    return ContentService.createTextOutput(JSON.stringify({ok:true})).setMimeType(ContentService.MimeType.JSON);
  } finally { lock.releaseLock(); }
}
