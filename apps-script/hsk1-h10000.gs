/**
 * HSK 1 – Đề mẫu H10000 (BTVN) — nhận bài + Bảng vàng (thang 100)
 * Sheet: "BTVN – HSK 1 Đề mẫu H10000 (kết quả)"
 * Dự án Apps Script độc lập (script.new), ghi vào Sheet theo SHEET_ID
 * Triển khai: Triển khai → Tùy chọn triển khai mới → Ứng dụng web
 *   - Thực thi dưới dạng: Tôi
 *   - Người có quyền truy cập: Bất kỳ ai
 * Copy link …/exec, dán vào biến SEND_URL trong docs/hsk1-h10000.html
 */
var SHEET_ID = "1VNHrVAXsMwDd5aoyfb8SSow7MxJBwImvkveihEpjEwI";
var HEADERS = ["Thời gian nộp","Lớp","Học sinh","Điểm (/100)","Thời gian làm (giây)","Thời gian làm",
  "Nghe (/50)","Đọc (/50)","Số câu đúng","Lần nộp","Chi tiết bài làm"];

function sheet_() {
  var sh = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
  var cur = sh.getLastRow() ? sh.getRange(1,1,1,HEADERS.length).getValues()[0].join("|") : "";
  if (cur !== HEADERS.join("|")) {
    if (sh.getLastRow() > 0 && sh.getRange(1,1).getValue() !== HEADERS[0]) sh.insertRowBefore(1);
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
    sh.appendRow([new Date(), p.lop || "", p.hoc_sinh || "", +p.tong || 0, +p.giay || 0, mmss_(p.giay),
      +p.nghe || 0, +p.doc || 0, "'" + (p.so_cau_dung || ""), +p.lan_nop || 1, p.chi_tiet || ""]);
    return ContentService.createTextOutput(JSON.stringify({ok:true})).setMimeType(ContentService.MimeType.JSON);
  } finally { lock.releaseLock(); }
}

/** GET ?lop=K1 → Bảng vàng của lớp (mỗi học sinh tính LẦN NỘP ĐẦU TIÊN). Không có lop → danh sách lớp. */
function doGet(e) {
  var p = e.parameter || {}, sh = sheet_(), last = sh.getLastRow();
  var rows = last > 1 ? sh.getRange(2,1,last-1,5).getValues() : [];
  var key = function(s){ return String(s).toUpperCase().replace(/\s+/g,""); };
  var classes = {}, first = {};
  rows.forEach(function(r){
    var lop = key(r[1]); if (!lop || !r[2]) return;
    classes[lop] = true;
    var id = lop + "|" + key(r[2]);
    if (!first[id]) first[id] = {lop: lop, ten: String(r[2]).trim(), diem: +r[3], giay: +r[4]};
  });
  var out = {lops: Object.keys(classes).sort()};
  if (p.lop) {
    out.lop = key(p.lop);
    out.bxh = Object.keys(first).map(function(k){ return first[k]; })
      .filter(function(x){ return x.lop === out.lop; })
      .sort(function(a,b){ return b.diem - a.diem || a.giay - b.giay; });
  }
  var json = JSON.stringify(out);
  if (p.callback) return ContentService.createTextOutput(p.callback + "(" + json + ")").setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
