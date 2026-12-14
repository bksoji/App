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

/* ============================================================
   SMART FILTER: normalisasi nomenklatur
   ============================================================ */

/* Normalisasi teks umum:
   - lowercase
   - trim & collapse spasi
   - buang tanda baca berlebih
   - buang prefix/suffix umum (PT, CV, Universitas, Univ, dll.)
*/
window.normalizeText = function(s){
  if (s === undefined || s === null) return '';
  var t = String(s).toLowerCase().trim();
  // buang tanda baca yang tidak relevan, ganti dengan spasi
  t = t.replace(/[.,;:!?()\[\]{}"'"'`~@#$%^&*_+=|\\\/<>-]/g, ' ');
  // collapse spasi
  t = t.replace(/\s+/g, ' ').trim();
  return t;
};

/* Normalisasi nama universitas: buang prefix umum + singkatan umum */
window.normalizeUniversity = function(s){
  var t = window.normalizeText(s);
  if (!t) return '';
  // buang prefix/suffix umum
  var strip = ['universitas','university','univ','u','universitas negeri','negeri','swasta','institut','institute','sekolah tinggi','politeknik','akademi','pt','cv'];
  // ganti singkatan umum
  var alias = {
    'unpad':'universitas padjadjaran',
    'unpar':'universitas parahyangan',
    'itb':'institut teknologi bandung',
    'ipb':'institut pertanian bogor',
    'upi':'universitas pendidikan indonesia',
    'unpas':'universitas pasundan',
    'unsil':'universitas siliwangi',
    'uniga':'universitas garut',
    'uninus':'universitas islam nusantara',
    'unissula':'universitas islam sultan agung',
    'ugm':'universitas gadjah mada',
    'ui':'universitas indonesia',
    'its':'institut teknologi sepuluh nopember',
    'unair':'universitas airlangga',
    'undip':'universitas diponegoro',
    'ub':'universitas brawijaya',
    'unpad':'universitas padjadjaran',
    'uinsgd':'uin sunan gunung djati',
    'uin':'uin sunan gunung djati',
    'stis':'sekolah tinggi ilmu statistik',
    'stan':'sekolah tinggi akuntansi negara',
    'akpol':'akademi kepolisian',
    'ipdn':'institut pemerintahan dalam negeri',
    'poltekip':'politeknik imigrasi',
    'poltekkes':'politeknik kesehatan',
    'polban':'politeknik negeri bandung',
    'polman':'politeknik manufaktur',
    'telkom':'universitas telkom',
    'unb':'universitas nusa bangsa',
    'binus':'universitas bina nusantara',
    'untar':'universitas tarumanagara',
    'ukdw':'universitas kristen duta wacana',
    'uph':'universitas pelita harapan',
    'presuniv':'universitas presiden',
    'unsoed':'universitas jenderal soedirman',
    'uns':'universitas sebelas maret',
    'unhas':'universitas hasanuddin',
    'unri':'universitas riau',
    'unsri':'universitas sriwijaya',
    'unud':'universitas udayana',
    'unram':'universitas mataram',
    'unmul':'universitas mulawarman',
    'untan':'universitas tanjungpura',
    'unib':'universitas bengkulu',
    'unja':'universitas jambi',
    'unibraw':'universitas brawijaya'
  };
  // cek alias dulu
  for (var k in alias) {
    if (t === k || t.indexOf(k + ' ') === 0 || t.indexOf(' ' + k) !== -1) {
      // hanya ganti jika alias muncul sebagai kata utuh
      var re = new RegExp('\\b' + k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + '\\b','g');
      t = t.replace(re, alias[k]);
    }
  }
  // buang prefix
  strip.forEach(function(w){
    var re = new RegExp('^' + w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + '\\b','i');
    t = t.replace(re, '').trim();
  });
  // buang gelar/kata sambung
  t = t.replace(/\b(univ|universitas|university|institut|institute|sekolah tinggi|politeknik)\b/g,'').trim();
  // collapse lagi
  t = t.replace(/\s+/g,' ').trim();
  return t;
};

/* Normalisasi nama perusahaan: buang PT, CV, Tbk, dll. */
window.normalizeCompany = function(s){
  var t = window.normalizeText(s);
  if (!t) return '';
  var strip = ['pt','cv','ud','fa','tbk','persero','perseroan terbatas','perusahaan','toko','warung','kedai','koperasi','yayasan','bumn','bumd'];
  strip.forEach(function(w){
    var re = new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + '\\b','gi');
    t = t.replace(re,'');
  });
  t = t.replace(/\s+/g,' ').trim();
  return t;
};

/* Normalisasi kategori (pilihan/ekspektasi) */
window.normalizeCategory = function(s){
  var t = window.normalizeText(s);
  if (!t) return '';
  // gabungkan varian
  if (t.indexOf('kuliah') !== -1 || t.indexOf('universitas') !== -1 || t.indexOf('pt') !== -1 || t.indexOf('akademi') !== -1) return 'kuliah';
  if (t.indexOf('kerja') !== -1 || t.indexOf('bekerja') !== -1 || t.indexOf('pekerjaan') !== -1 || t.indexOf('wirausaha') !== -1 || t.indexOf('usaha') !== -1) return 'kerja';
  if (t.indexOf('tni') !== -1 || t.indexOf('polisi') !== -1 || t.indexOf('polri') !== -1 || t.indexOf('kedinasan') !== -1 || t.indexOf('dinass') !== -1) return 'tni_polisi';
  if (t.indexOf('lain') !== -1 || t.indexOf('other') !== -1 || t.indexOf('lainnya') !== -1) return 'lainnya';
  return t;
};

/* Smart filter: cek apakah nilai cocok dengan query, dengan normalisasi pintar */
window.smartMatch = function(value, query, kind){
  if (!query || !query.trim()) return true;
  var q = window.normalizeText(query);
  if (!q) return true;

  var v = String(value || '');
  var vNorm = window.normalizeText(v);
  var vSmart = vNorm;

  if (kind === 'university') vSmart = window.normalizeUniversity(v);
  else if (kind === 'company') vSmart = window.normalizeCompany(v);
  else if (kind === 'category') vSmart = window.normalizeCategory(v);

  // exact / contains pada teks normal
  if (vNorm.indexOf(q) !== -1) return true;

  // contains pada teks smart
  if (vSmart.indexOf(q) !== -1) return true;

  // smart query juga dinormalisasi sesuai kind
  var qSmart = q;
  if (kind === 'university') qSmart = window.normalizeUniversity(query);
  else if (kind === 'company') qSmart = window.normalizeCompany(query);
  else if (kind === 'category') qSmart = window.normalizeCategory(query);

  if (qSmart && vSmart.indexOf(qSmart) !== -1) return true;

  return false;
};

/* ============================================================
   SMART FILTER: deteksi nomenklatur berbeda tapi maksud sama
   Mengembalikan array kelompok varian untuk ditampilkan di UI.
   ============================================================ */
window.detectVariants = function(rows, field, kind){
  var map = {}; // normalized key -> { display: Set of original strings, count }
  rows.forEach(function(r){
    var raw = r[field];
    if (!raw) return;
    var key = kind === 'university' ? window.normalizeUniversity(raw)
            : kind === 'company' ? window.normalizeCompany(raw)
            : kind === 'category' ? window.normalizeCategory(raw)
            : window.normalizeText(raw);
    if (!key) return;
    if (!map[key]) map[key] = { display: {}, count: 0, raw: [] };
    map[key].display[String(raw).trim()] = true;
    map[key].count++;
    map[key].raw.push(String(raw).trim());
  });

  // hanya kembalikan grup yang punya >1 varian tampilan
  var variants = [];
  Object.keys(map).forEach(function(key){
    var group = map[key];
    var displayList = Object.keys(group.display);
    if (displayList.length > 1) {
      variants.push({
        normalized: key,
        variants: displayList,
        count: group.count
      });
    }
  });
  variants.sort(function(a,b){ return b.count - a.count; });
  return variants;
};
