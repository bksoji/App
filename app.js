/* ============================================================
   KONFIGURASI: GANTI DENGAN URL /exec GAS ANDA
   ============================================================ */
window.API_BASE = 'https://script.google.com/macros/s/AKfycbwXB1phJ0pvOZgiVl_d29pd-Pxbnd7BsVHLMdlBUCv6mwpLc_oK3s1X-mZDANNi1aVH1g/exec';

/* ============================================================
   Helper: panggil API GAS via fetch (hindari preflight CORS)
   ============================================================ */
window.apiCall = function(action, payload){
  payload = payload || {};
  // Untuk GET (stats publik), kirim via query string
  if (action === 'getDashboardStats') {
    var url = window.API_BASE + '?action=' + encodeURIComponent(action);
    return fetch(url).then(function(r){ return r.json(); });
  }
  // Untuk POST, pakai text/plain agar tidak memicu preflight OPTIONS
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

/* Helper: cek status login admin */
window.isAdminLogged = function(){
  return sessionStorage.getItem('bk_admin_logged') === '1';
};
window.getAdminToken = function(){
  return sessionStorage.getItem('bk_admin_token') || '';
};
window.setAdminSession = function(token){
  sessionStorage.setItem('bk_admin_logged', '1');
  sessionStorage.setItem('bk_admin_token', token);
};
window.clearAdminSession = function(){
  sessionStorage.removeItem('bk_admin_logged');
  sessionStorage.removeItem('bk_admin_token');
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
