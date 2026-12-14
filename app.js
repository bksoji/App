/* ============================================================
   KONFIGURASI: GANTI DENGAN URL /exec GAS ANDA
   ============================================================ */
window.API_BASE = 'https://script.google.com/macros/s/AKfycbwXB1phJ0pvOZgiVl_d29pd-Pxbnd7BsVHLMdlBUCv6mwpLc_oK3s1X-mZDANNi1aVH1g/exec';

/* ============================================================
   Helper: panggil API GAS via fetch
   ============================================================ */
window.apiCall = function(action, payload){
  payload = payload || {};
  if (action === 'getDashboardStats') {
    var url = window.API_BASE + '?action=' + encodeURIComponent(action);
    return fetch(url).then(function(r){ return r.json(); });
  }
  var body = JSON.stringify(Object.assign({}, payload, { action: action }));
  return fetch(window.API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: body
  }).then(function(r){ return r.json(); });
};

/* Helper: escape HTML */
window.escHtml = function(s){
  if (s === undefined || s === null) return '';
  return String(s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
};

/* Helper: status login admin (tanpa token) */
window.isAdminLogged = function(){
  return sessionStorage.getItem('bk_admin_logged') === '1';
};
window.setAdminSession = function(){
  sessionStorage.setItem('bk_admin_logged', '1');
};
window.clearAdminSession = function(){
  sessionStorage.removeItem('bk_admin_logged');
  sessionStorage.removeItem('bk_admin_token'); // bersihkan sisa token lama
};

/* Helper: download base64 */
window.downloadBase64 = function(filename, mime, base64){
  var byteChars = atob(base64);
  var byteNumbers = new Array(byteChars.length);
  for (var i=0;i<byteChars.length;i++) byteNumbers[i] = byteChars.charCodeAt(i);
  var byteArray = new Uint8Array(byteNumbers);
  var blob = new Blob([byteArray], {type: mime});
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function(){ URL.revokeObjectURL(url); }, 2000);
};
