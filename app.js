const detailQuestions = [
{ key: 'alur', text: 'Ceritakan alur pemakaiannya, dari pengguna membuka website sampai selesai. Misalnya lihat menu, pilih, masuk keranjang, lalu bayar bagaimana?' },
{ key: 'pembayaran', text: 'Pembayarannya bagaimana? Tunai di tempat, transfer, QRIS, atau cukup pesan lewat WhatsApp?' },
{ key: 'konten', text: 'Konten apa saja yang mau ditampilkan? Misalnya daftar menu dan harga, foto, promo, jam buka, alamat, atau testimoni?' },
{ key: 'prioritas', text: 'Dari semua fitur tadi, mana yang paling penting dan harus ada duluan? Ada yang boleh menyusul nanti?' }
];
const mainAgent = { name: 'Nara', role: 'Nexora CS', badge: 'yellow' };

const questions = [
{ key: 'usaha', text: 'Halo! Saya Nara dari Nexora Studio. Apa nama usaha atau bisnis Anda?' },
{ key: 'jenis', text: 'Baik. Jenis aplikasi apa yang Anda inginkan? (Contoh: E-commerce, Kasir, Booking, dll)' },
{ key: 'fitur', text: 'Apa saja fitur utama yang wajib ada di aplikasi ini?' },
{ key: 'pengguna', text: 'Siapa target utama pengguna aplikasi ini?' },
{ key: 'gaya', text: 'Gaya tampilan seperti apa yang Anda inginkan? (Contoh: Minimalis, Brutalism, Modern, Colorful)' }
];

const recommendationBank = {
0: [
{ text: '1. Toko Kelontong Sembako Nusantara (Fokus suplai luar pulau)\n2. Grosir & Ekspedisi Lokal (Distribusi langsung)\nPilih nomor 1 atau 2?' },
{ text: '3. Kuliner & Oleh-Oleh Khas Daerah (Kirim antar pulau)\n4. Usaha Jasa Titip (Jastip) & Kurir Lokal\nPilih nomor 3 atau 4?' }
],
1: [
{ text: '1. Mobile App (Android/iOS) - Praktis untuk pelanggan di luar pulau.\n2. Web Responsive - Akses cepat tanpa install.\nPilih nomor 1 atau 2?' },
{ text: '3. Progressive Web App (PWA) - Gabungan web dan aplikasi mobile ringan.\n4. Portal Dashboard SaaS - Khusus manajemen stok grosir.\nPilih nomor 3 atau 4?' }
],
2: [
{ text: '1. Katalog Produk & Keranjang Belanja.\n2. Chat WhatsApp Langsung / Checkout Otomatis.\nPilih nomor 1 atau 2?' },
{ text: '3. Sistem Tracking Resi & Cek Ongkir Otomatis.\n4. Program Membership & Diskon Member.\nPilih nomor 3 atau 4?' }
],
3: [
{ text: '1. Pembeli langsung / End-user retail.\n2. Reseller / Agen grosir luar pulau.\nPilih nomor 1 atau 2?' },
{ text: '3. Distributor tunggal dan admin gudang.\n4. Masyarakat umum penikmat kuliner.\nPilih nomor 3 atau 4?' }
],
4: [
{ text: '1. Neubrutalism (Menarik, tegas, populer saat ini).\n2. Clean Minimalis (Profesional, bersih).\nPilih nomor 1 atau 2?' },
{ text: '3. Colorful & Playful (Ramah dan ceria).\n4. Dark Mode Corporate (Eksklusif dan elegan).\nPilih nomor 3 atau 4?' }
],
5: [
{ text: '1. Paket Standar (Rp 3jt - 5jt) - Cocok untuk peluncuran awal.\n2. Paket Kustom Lengkap (Rp 7jt - 10jt) - Fitur penuh & optimal.\nPilih nomor 1 atau 2?' },
{ text: '3. Paket Enterprise Skala Besar (> Rp 15jt) - Custom server & integrasi.\nPilih nomor 3?' }
]
};

let state = {
step: 0,
answers: {},
messages: [],
stage: 'sapa',
recIndices: {},
progress: 0
};

let historyList = [];

const chatBox = document.getElementById('chat-box');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const interactiveArea = document.getElementById('interactive-area');
const currentAgentIndicator = document.getElementById('current-agent-indicator');
const btnReset = document.getElementById('btn-reset');
const btnNewChat = document.getElementById('btn-new-chat');
const btnMic = document.getElementById('btn-mic');
const micStatus = document.getElementById('mic-status');
const historyPanel = document.getElementById('history-panel');
const historyUl = document.getElementById('history-list');
const progressBarFill = document.getElementById('progress-bar-fill');
const progressPercent = document.getElementById('progress-percent');

function init() {
loadStorage();
if (state.messages.length === 0) {
addAiMessage(mainAgent, 'Halo, selamat datang di Nexora Studio. Saya Nara, CS yang akan membantu Anda. Silakan curhat dulu, Anda ingin membuat website atau aplikasi seperti apa? Ceritakan bebas saja, nanti saya periksa kelengkapannya.');
} else {
renderAll();
}
updateStageUI();
updateProgressUI();
renderHistoryUI();
chatForm.addEventListener('submit', handleUserSubmit);
btnReset.addEventListener('click', resetApp);
btnNewChat.addEventListener('click', handleNewChatClick);
initSpeechRecognition();
}

function saveStorage() {
localStorage.setItem('nexora_state_aurora_wa_v2', JSON.stringify(state));
localStorage.setItem('nexora_history_aurora_wa_v2', JSON.stringify(historyList));
}

function loadStorage() {
try {
const saved = localStorage.getItem('nexora_state_aurora_wa_v2');
if (saved) {
const parsed = JSON.parse(saved);
if (parsed && Array.isArray(parsed.messages) && parsed.answers) {
state = parsed;
if (!state.recIndices) state.recIndices = {};
if (state.progress === undefined) state.progress = 0;
}
}
const savedHist = localStorage.getItem('nexora_history_aurora_wa_v2');
if (savedHist) {
const parsedHist = JSON.parse(savedHist);
if (Array.isArray(parsedHist)) historyList = parsedHist;
}
} catch (e) { /* data rusak diabaikan, mulai bersih */ }
}

function renderAll() {
chatBox.innerHTML = '';
state.messages.forEach(msg => {
appendMessageDOM(msg);
});
renderInteractiveControls();
updateStageUI();
updateProgressUI();
renderHistoryUI();
}

function escHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function appendMessageDOM(msg) {
const div = document.createElement('div');
div.className = `message ${msg.sender}`;
if (msg.sender === 'ai') {
const ag = msg.agent || mainAgent;
div.innerHTML = `<span class="badge ${escHtml(ag.badge||'yellow')}">${escHtml(ag.name)} (${escHtml(ag.role)})</span><p>${escHtml(msg.text)}</p>`;
if (msg.htmlContent) {
div.innerHTML += msg.htmlContent;
}
} else {
div.innerHTML = `<p>${escHtml(msg.text)}</p>`;
}
chatBox.appendChild(div);
chatBox.scrollTop = chatBox.scrollHeight;
}

let typingQueue = Promise.resolve();
function addAiMessage(agent, text, htmlContent = '') {
typingQueue = typingQueue.then(() => new Promise(resolve => {
const _done = resolve;
const typing = document.createElement('div');
typing.className = 'message ai';
typing.innerHTML = '<span class="badge ' + agent.badge + '">' + escHtml(agent.name) + ' (' + escHtml(agent.role) + ')</span><p><span class="typing-indicator"><span></span><span></span><span></span></span></p>';
chatBox.appendChild(typing);
chatBox.scrollTop = chatBox.scrollHeight;
const delay = Math.min(1600, 650 + String(text).length * 6);
setTimeout(() => {
typing.remove();
const msg = { sender: 'ai', agent, text, htmlContent };
state.messages.push(msg);
appendMessageDOM(msg);
currentAgentIndicator.textContent = `${agent.name} (${agent.role})`;
currentAgentIndicator.className = `badge ${agent.badge}`;
saveStorage();
_done();
}, delay);
}));
}

function addUserMessage(text) {
const msg = { sender: 'user', text };
state.messages.push(msg);
appendMessageDOM(msg);
saveStorage();
}

function handleUserSubmit(e) {
e.preventDefault();
const val = chatInput.value.trim();
if (!val) return;
chatInput.value = '';

addUserMessage(val);
processFlow(val);
}

function isRecommendationQuery(val) {
const lower = val.toLowerCase();
return lower.includes('rekomendasi') || lower.includes('saran') || lower.includes('bingung') || lower.includes('terserah') || lower.includes('apa ya') || lower.includes('yang lain') || lower.includes('masih ada');
}

function getNextRecommendation(stepIndex) {
if (!state.recIndices[stepIndex]) {
state.recIndices[stepIndex] = 0;
}
const list = recommendationBank[stepIndex] || [];
const idx = state.recIndices[stepIndex];
if (idx < list.length) {
state.recIndices[stepIndex]++;
return `Rekomendasi pilihan untuk Anda:\n${list[idx].text}`;
} else {
return `Itu adalah daftar pilihan terbaik yang kami sediakan untuk tahap ini. Silakan tentukan pilihan Anda atau ketik jawaban Anda sendiri.`;
}
}


function validateAnswer(key, val) {
const v = val.trim();
const lower = v.toLowerCase();
const letters = (v.match(/[a-zA-Z]/g) || []).length;
const words = v.split(/\s+/).filter(Boolean);
const asal = ['test','tes','halo','hai','asal','abc','asdf','qwerty','xxx','aaa','oke','ok','ya','iya','nggak','tidak','terserah','bebas','apa','mana'];
if (asal.includes(lower)) return false;
if (/^(.)\1+$/.test(lower.replace(/\s/g,''))) return false;
if (letters >= 4 && !/[aeiou]/i.test(v)) return false;
if (key === 'anggaran') return /\d/.test(v) && v.length >= 3;
if (key === 'usaha') return v.length >= 3 && letters >= 3;
if (key === 'jenis') return v.length >= 3 && letters >= 3;
if (key === 'fitur') return words.length >= 2 && letters >= 6;
if (key === 'pengguna') return v.length >= 3 && letters >= 3;
if (key === 'gaya') return v.length >= 4 && letters >= 4;
return v.length >= 3;
}
const clarifyText = {
usaha: 'Nama usahanya belum jelas. Boleh sebutkan nama usaha atau bisnis Anda? Contoh: Warkop Warsan, Toko Sembako Nusantara.',
jenis: 'Jenis aplikasinya belum jelas. Mau aplikasi apa? Contoh: kasir, e-commerce, booking, katalog menu.',
fitur: 'Fitur utamanya belum jelas. Sebutkan minimal dua kata, contoh: katalog menu dan keranjang, atau kasir dan laporan penjualan.',
pengguna: 'Target penggunanya belum jelas. Siapa yang memakai aplikasi ini? Contoh: pelanggan warung, reseller, admin toko.',
gaya: 'Gaya tampilannya belum jelas. Contoh: minimalis, modern, colorful, aurora, neubrutalism.',
anggaran: 'Anggarannya belum jelas. Sebutkan angka perkiraannya, contoh: 500 ribu, 2 juta, atau 5-10 juta.'
};

function estimasiAnggaran(a) {
const fiturCount = (a.fitur || '').split(',').filter(Boolean).length;
let base = 500000;
if ((a.jenis || '').toLowerCase().includes('kasir') || (a.jenis || '').toLowerCase().includes('e-commerce')) base = 1500000;
base += Math.max(0, fiturCount - 2) * 250000;
if ((a.pembayaran || '').toLowerCase().includes('qris')) base += 500000;
return 'Rp' + base.toLocaleString('id-ID') + ' (estimasi tim Nexora, final setelah flowchart disetujui)';
}
function parseCurhat(val) {
const lower = val.toLowerCase();
const a = state.answers;
const usahaMatch = val.match(/(?:usaha|toko|warung|warkop|bisnis|nama(?:nya)?)\s+(?:saya\s+)?(?:bernama\s+)?([A-Z][\w ]{2,30})/);
if (usahaMatch && !a.usaha) a.usaha = usahaMatch[1].trim();
const jenisMap = [['kasir','Aplikasi Kasir'],['e-commerce','E-commerce'],['toko online','E-commerce'],['booking','Aplikasi Booking'],['katalog','Website Katalog'],['menu','Website Katalog Menu'],['portofolio','Website Portofolio'],['company profile','Company Profile'],['absensi','Aplikasi Absensi'],['stok','Aplikasi Stok'],['website','Website'],['web','Website'],['aplikasi','Aplikasi']];
for (const [k,v] of jenisMap) { if (lower.includes(k) && !a.jenis) { a.jenis = v; break; } }
const fiturMap = ['katalog','keranjang','pembayaran','kasir','laporan','login','stok','pencarian','filter','chat whatsapp','checkout','booking','galeri','menu','harga','riwayat','dashboard'];
const found = fiturMap.filter(f => lower.includes(f));
if (found.length && !a.fitur) a.fitur = found.join(', ');
const gayaMap = [['aurora','Aurora'],['minimalis','Minimalis'],['modern','Modern'],['colorful','Colorful'],['gelap','Gelap'],['neubrutalism','Neubrutalism'],['brutalism','Brutalism']];
for (const [k,v] of gayaMap) { if (lower.includes(k) && !a.gaya) { a.gaya = v; break; } }
const anggaranMatch = val.match(/(\d+[\d.,]*\s*(?:ribu|juta|rb|jt|k)?)/i);
if (/(anggaran|budget|biaya)/.test(lower) && anggaranMatch && !a.anggaran) a.anggaran = anggaranMatch[1];
const penggunaMap = [['pelanggan','Pelanggan'],['reseller','Reseller'],['admin','Admin'],['siswa','Siswa'],['guru','Guru'],['umum','Masyarakat umum']];
for (const [k,v] of penggunaMap) { if (lower.includes(k) && !a.pengguna) { a.pengguna = v; break; } }
}
function aturSendiri(key) {
const pilihan = {
usaha: 'Usaha Anda',
jenis: 'Website Katalog',
fitur: 'katalog, pencarian, keranjang, chat WhatsApp',
pengguna: 'Pelanggan umum',
gaya: 'Aurora modern',
alur: 'Pengguna membuka website, melihat katalog, memilih, masuk keranjang, lalu pesan',
pembayaran: 'Tunai di tempat dan QRIS',
konten: 'Daftar menu dan harga, foto, jam buka, alamat, promo',
prioritas: 'Katalog dan keranjang dulu, fitur lain menyusul'
};
return pilihan[key] || 'Saya atur yang terbaik untuk Anda';
}
function processFlow(val) {
if (state.pendingAtur) {
const lower = val.toLowerCase();
if (!/(tidak|nggak|gak|jangan|ubah|ganti|kurang)/.test(lower) && /(setuju|boleh|oke|ok|iya|ya|lanjut|bagus|gas)/.test(lower)) {
const dipilih = state.pendingAtur;
state.pendingAtur = null;
addAiMessage(mainAgent, 'Baik, saya pakai pilihan itu ya.');
if (state.stage === 'pendalaman') {
const dq = detailQuestions[state.detailStep || 0];
state.answers[dq.key] = dipilih;
for (let i = (state.detailStep || 0) + 1; i < detailQuestions.length; i++) {
state.answers[detailQuestions[i].key] = aturSendiri(detailQuestions[i].key);
}
state.detailStep = detailQuestions.length;
state.stage = 'flowchart';
updateStageUI();
addAiMessage(mainAgent, 'Sisanya sekalian saya aturkan supaya tidak lama. Saya susun flowchart-nya sekarang.');
triggerFlowchartStage();
saveStorage();
return;
}
processFlow(dipilih);
return;
}
if (/(tidak|nggak|gak|jangan|ubah|ganti|kurang)/.test(lower)) {
state.pendingAtur = null;
addAiMessage(mainAgent, 'Baik, tidak saya pakai. Menurut Anda maunya bagaimana? Ceritakan saja, nanti saya sesuaikan.');
return;
}
addAiMessage(mainAgent, 'Kalau seperti ini bagaimana, setuju atau mau diubah?');
saveStorage();
return;
}
if (state.stage === 'sapa') {
const lower = val.toLowerCase();
const mauWeb = /(web|website|aplikasi|app|kasir|toko online|katalog|booking|buat|bikin|ingin|mau|butuh)/.test(lower);
if (!mauWeb) {
addAiMessage(mainAgent, 'Siap, saya dengarkan. Kalau sudah siap, ceritakan website atau aplikasi seperti apa yang ingin Anda buat, fiturnya apa saja, nanti saya bantu lengkapi.');
return;
}
parseCurhat(val);
state.stage = 'curhat';
const terisi = questions.filter(q => state.answers[q.key]).length;
state.progress = Math.round((terisi / questions.length) * 100);
state.step = questions.findIndex(q => !state.answers[q.key]);
updateStageUI();
updateProgressUI();
if (state.step === -1) {
state.stage = 'pendalaman';
state.detailStep = 0;
updateStageUI();
addAiMessage(mainAgent, 'Curhat Anda sudah lengkap. Supaya hasilnya lebih bagus, saya gali sedikit lagi sebelum menyusun flowchart. ' + detailQuestions[0].text);
} else {
addAiMessage(mainAgent, 'Baik, saya periksa curhat Anda. ' + (terisi ? terisi + ' hal sudah jelas, bar kejelasan saya tampilkan. ' : 'Bar kejelasan saya tampilkan, kita lengkapi satu per satu. ') + questions[state.step].text.replace(/^Halo! Saya Nara dari Nexora Studio\. /,''));
}
saveStorage();
return;
}
if (state.stage === 'curhat' && /(terserah|atur sendiri|atur aja|bebas|yang terbaik)/i.test(val)) {
const q = questions[state.step];
const dipilih = aturSendiri(q.key);
state.pendingAtur = dipilih;
addAiMessage(mainAgent, 'Siap, saya atur sendiri ya. Untuk ' + q.key + ' saya pilihkan: ' + dipilih + '. Alasannya, pilihan ini paling umum dipakai dan aman untuk kebutuhan seperti punya Anda, jadi hasilnya nanti rapi dan mudah dipakai. Kalau seperti ini bagaimana, setuju atau mau diubah?');
saveStorage();
return;
}
if (state.stage === 'pendalaman' && /(terserah|atur sendiri|atur aja|bebas|yang terbaik)/i.test(val)) {
const dq = detailQuestions[state.detailStep || 0];
const dipilih = aturSendiri(dq.key);
state.pendingAtur = dipilih;
addAiMessage(mainAgent, 'Siap, saya atur sendiri ya. Saya pilihkan: ' + dipilih + '. Alasannya, alur ini paling sederhana untuk pengguna dan tidak membingungkan, jadi peluang pesanan selesai lebih besar. Kalau seperti ini bagaimana, setuju atau mau diubah?');
saveStorage();
return;
}
if (state.stage === 'pendalaman') {
if (!validateAnswer('fitur', val)) {
addAiMessage(mainAgent, 'Boleh diceritakan sedikit lebih jelas? ' + detailQuestions[state.detailStep || 0].text);
return;
}
const dq = detailQuestions[state.detailStep || 0];
state.answers[dq.key] = val;
state.detailStep = (state.detailStep || 0) + 1;
if (state.detailStep < detailQuestions.length) {
addAiMessage(mainAgent, 'Baik, saya catat. ' + detailQuestions[state.detailStep].text);
} else {
state.stage = 'flowchart';
updateStageUI();
addAiMessage(mainAgent, 'Terima kasih, curhatnya sudah lengkap dan mendalam. Saya susun flowchart-nya sekarang.');
triggerFlowchartStage();
}
saveStorage();
return;
}
if (state.stage === 'curhat') {
const currentQ = questions[state.step];
if (isRecommendationQuery(val)) {
const recText = getNextRecommendation(state.step);
addAiMessage(mainAgent, recText);
return; // Progress does not increase until user chooses
}

const pilihanNomor = /^[1-4]$/.test(val.trim()) && (state.recIndices[state.step] || 0) > 0;
if (pilihanNomor) {
state.answers[currentQ.key] = 'Pilihan rekomendasi nomor ' + val.trim();
state.step++;
state.progress = Math.round((state.step / questions.length) * 100);
updateProgressUI();
if (state.step < questions.length) { addAiMessage(mainAgent, questions[state.step].text); }
else { state.stage = 'flowchart'; updateStageUI(); triggerFlowchartStage(); }
saveStorage();
return;
}
if (!validateAnswer(currentQ.key, val)) {
addAiMessage(mainAgent, clarifyText[currentQ.key] || 'Jawabannya belum jelas, boleh diperjelas?');
return;
}
state.answers[currentQ.key] = val;
const terisi2 = questions.filter(q => state.answers[q.key]).length;
state.progress = Math.round((terisi2 / questions.length) * 100);
state.step = questions.findIndex(q => !state.answers[q.key]);
updateProgressUI();

if (state.step !== -1) {
addAiMessage(mainAgent, questions[state.step].text);
} else {
state.stage = 'pendalaman';
state.detailStep = 0;
updateStageUI();
addAiMessage(mainAgent, 'Kebutuhan dasar sudah jelas 100%. Supaya hasilnya lebih bagus, saya gali sedikit lagi sebelum menyusun flowchart. ' + detailQuestions[0].text);
}
} else if (state.stage === 'flowchart' || state.stage === 'uiux') {
addAiMessage(mainAgent, 'Silakan pakai tombol Setujui atau Minta Revisi di bawah, supaya tahapnya jelas.');
} else if (state.stage === 'flowchart-revisi') {
if (val.trim().split(/\s+/).length < 2) { addAiMessage(mainAgent, 'Revisinya belum jelas. Sebutkan bagian flowchart yang diubah, contoh: tambah langkah pembayaran.'); return; }
state.answers.revisiFlow = val;
state.stage = 'flowchart';
updateStageUI();
state.progress = 100;
updateProgressUI();
addAiMessage(mainAgent, `Baik, revisi dicatat: "${val}". Berikut flowchart yang diperbarui:`, getFlowchartHTML());
renderInteractiveControls();
} else if (state.stage === 'uiux-revisi') {
if (val.trim().split(/\s+/).length < 2) { addAiMessage(mainAgent, 'Revisi desainnya belum jelas. Contoh: warna ganti biru, tombol lebih besar.'); return; }
state.answers.revisiUI = val;
state.stage = 'uiux';
updateStageUI();
state.progress = 100;
updateProgressUI();
addAiMessage(mainAgent, `Revisi desain dicatat: "${val}". Berikut mockup UI/UX yang diperbarui:`, getUIUXHTML());
renderInteractiveControls();
}
saveStorage();
}

function triggerFlowchartStage() {
state.progress = 100;
updateProgressUI();
let summary = `Semua data terkumpul!\n- Usaha: ${state.answers.usaha}\n- Jenis: ${state.answers.jenis}\n- Fitur: ${state.answers.fitur}\n- Target: ${state.answers.pengguna}\n- Gaya: ${state.answers.gaya}\n- Estimasi anggaran: ${estimasiAnggaran(state.answers)}`;
addAiMessage(mainAgent, `Ringkasan kebutuhan diterima. Tim di belakang layar (Arya PM, Bima DA, Citra UI) menyusun rancangan alurnya.`);
addAiMessage(mainAgent, summary, getFlowchartHTML());
renderInteractiveControls();
}

function fcClean(val, fallback) {
const v = String(val || '').trim();
const junk = ['halo', 'hai', 'hello', 'hi', 'oke', 'ok', 'ya', 'iya', 'tidak', 'nggak', 'gak', 'terserah', 'bingung'];
if (!v || v.length <= 2 || junk.includes(v.toLowerCase())) return fallback;
return v.length > 80 ? v.slice(0, 80) + '…' : v;
}
function fcEsc(s) {
return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function getFlowchartHTML() {
const usaha = fcEsc(fcClean(state.answers.usaha, 'usaha klien'));
const jenis = fcEsc(fcClean(state.answers.jenis, 'aplikasi'));
const fitur = fcEsc(fcClean(state.answers.fitur, 'fitur utama'));
const pengguna = fcEsc(fcClean(state.answers.pengguna, 'pengguna'));
const pembayaran = fcEsc(fcClean(state.answers.pembayaran, 'pembayaran'));
const navy = '#24344d';
const txt = 'fill:#fff;font-family:Arial,sans-serif;font-size:12px;text-anchor:middle';
const lbl = 'fill:#94a3b8;font-family:Arial,sans-serif;font-size:11px';
const line = 'stroke:#64748b;stroke-width:1.6;fill:none;marker-end:url(#fcArrow)';
return `<div class="flowchart-box" style="overflow-x:auto;background:#f8fafc;border-radius:14px;padding:12px">
<svg viewBox="0 0 640 860" style="min-width:560px;width:100%;height:auto" role="img" aria-label="Flowchart ${usaha}">
<defs><marker id="fcArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#64748b"/></marker></defs>
<rect x="255" y="10" width="90" height="38" rx="19" fill="${navy}"/><text x="300" y="34" style="${txt};font-weight:700">START</text>
<path d="M300 48 L300 72" style="${line}"/>
<polygon points="190,72 430,72 405,118 165,118" fill="${navy}"/>
<text x="300" y="92" style="${txt}">Menampilkan halaman utama</text>
<text x="300" y="108" style="${txt}">${jenis} ${usaha}</text>
<path d="M300 118 L300 142" style="${line}"/>
<rect x="195" y="142" width="210" height="46" rx="8" fill="${navy}"/>
<text x="300" y="162" style="${txt}">${pengguna} memilih</text>
<text x="300" y="178" style="${txt}">${fitur}</text>
<path d="M300 188 L300 212" style="${line}"/>
<polygon points="195,212 425,212 400,258 170,258" fill="${navy}"/>
<text x="300" y="240" style="${txt}">Input data pesanan</text>
<path d="M300 258 L300 282" style="${line}"/>
<polygon points="300,282 375,332 300,382 225,332" fill="${navy}"/>
<text x="300" y="326" style="${txt}">Apakah data</text>
<text x="300" y="342" style="${txt}">lengkap?</text>
<path d="M375 332 L470 332" style="${line}"/><text x="412" y="324" style="${lbl}">Tidak</text>
<polygon points="470,308 625,308 605,356 450,356" fill="${navy}"/>
<text x="537" y="328" style="${txt}">TAMPILKAN</text>
<text x="537" y="344" style="${txt}">"Lengkapi data dulu"</text>
<path d="M537 356 L537 392 L425 392 L425 235" style="${line}"/>
<path d="M300 382 L300 410" style="${line}"/><text x="308" y="400" style="${lbl}">Ya</text>
<rect x="195" y="410" width="210" height="46" rx="8" fill="${navy}"/>
<text x="300" y="430" style="${txt}">Sistem memproses</text>
<text x="300" y="446" style="${txt}">pesanan</text>
<path d="M300 456 L300 480" style="${line}"/>
<polygon points="300,480 375,530 300,580 225,530" fill="${navy}"/>
<text x="300" y="524" style="${txt}">Apakah pembayaran</text>
<text x="300" y="540" style="${txt}">berhasil?</text>
<path d="M375 530 L470 530" style="${line}"/><text x="412" y="522" style="${lbl}">Tidak</text>
<polygon points="470,506 625,506 605,554 450,554" fill="${navy}"/>
<text x="537" y="526" style="${txt}">TAMPILKAN</text>
<text x="537" y="542" style="${txt}">"Pembayaran gagal"</text>
<path d="M537 554 L537 596 L425 596 L425 433" style="${line}"/>
<path d="M300 580 L300 608" style="${line}"/><text x="308" y="598" style="${lbl}">Ya</text>
<polygon points="185,608 435,608 410,656 160,656" fill="${navy}"/>
<text x="300" y="630" style="${txt}">TAMPILKAN "Pesanan berhasil"</text>
<text x="300" y="646" style="${txt}">${pembayaran}</text>
<path d="M300 656 L300 690" style="${line}"/>
<polygon points="300,690 375,735 300,780 225,735" fill="${navy}"/>
<text x="300" y="730" style="${txt}">Apakah ingin</text>
<text x="300" y="746" style="${txt}">pesan lagi?</text>
<path d="M225 735 L120 735 L120 165 L195 165" style="${line}"/><text x="150" y="727" style="${lbl}">Ya</text>
<path d="M300 780 L300 806" style="${line}"/><text x="308" y="796" style="${lbl}">Tidak</text>
<rect x="255" y="806" width="90" height="38" rx="19" fill="${navy}"/><text x="300" y="830" style="${txt};font-weight:700">STOP</text>
</svg></div>`;
}

function renderInteractiveControls() {
interactiveArea.innerHTML = '';
if (state.stage === 'flowchart') {
const btnApprove = document.createElement('button');
btnApprove.className = 'btn-brutal yellow';
btnApprove.textContent = 'Setujui Flowchart';
btnApprove.onclick = () => approveFlowchart();

const btnRevise = document.createElement('button');
btnRevise.className = 'btn-brutal red';
btnRevise.textContent = 'Minta Revisi';
btnRevise.onclick = () => requestFlowchartRevision();

interactiveArea.appendChild(btnApprove);
interactiveArea.appendChild(btnRevise);
chatForm.style.display = 'flex';
} else if (state.stage === 'uiux') {
const btnApproveUI = document.createElement('button');
btnApproveUI.className = 'btn-brutal yellow';
btnApproveUI.textContent = 'Setujui Desain';
btnApproveUI.onclick = () => approveUI();

const btnReviseUI = document.createElement('button');
btnReviseUI.className = 'btn-brutal red';
btnReviseUI.textContent = 'Minta Revisi Desain';
btnReviseUI.onclick = () => requestUIRevision();

interactiveArea.appendChild(btnApproveUI);
interactiveArea.appendChild(btnReviseUI);
chatForm.style.display = 'flex';
} else if (state.stage === 'selesai') {
chatForm.style.display = 'none';
const keyBox = document.createElement('div');
keyBox.className = 'summary-box';
keyBox.style.width = '100%';
keyBox.innerHTML = '<h3>Buat Website dengan API Key Anda Sendiri</h3>'
+ '<p>Sebelum membuat website, masukkan API key Google AI Studio milik Anda di kolom bawah. API key ini dipakai langsung dari browser Anda untuk menulis kode website, tidak dikirim ke server kami dan tidak disimpan oleh kami. Kuota yang terpakai adalah kuota akun Anda sendiri, jadi jangan bagikan API key ini ke siapa pun.</p>'
+ '<details><summary style="cursor:pointer;font-weight:700">Cara membuat API key gratis</summary>'
+ '<ol style="margin:6px 0 6px 20px;line-height:1.7">'
+ '<li>Buka <a href="https://aistudio.google.com/api-keys" target="_blank" rel="noopener">aistudio.google.com/api-keys</a> dan login akun Google Anda.</li>'
+ '<li>Klik tombol <b>Create API key</b> atau <b>Buat kunci API</b>.</li>'
+ '<li>Pilih project yang ada, atau buat project baru kalau diminta.</li>'
+ '<li>API key akan tampil, klik ikon salin untuk menyalinnya.</li>'
+ '<li>Kembali ke halaman ini, tempel API key di kolom bawah, lalu klik Buat Website Sekarang.</li>'
+ '</ol>'
+ '<p>API key gratis punya batas kuota harian dari Google. Simpan baik-baik dan jangan bagikan ke siapa pun.</p></details>'
+ '<input id="client-api-key" type="password" placeholder="Tempel API key Google AI Studio Anda" style="width:100%;padding:13px 16px;border-radius:999px;border:1px solid rgba(148,197,255,.35);margin:10px 0;background:rgba(255,255,255,.08);color:inherit">';
const btnKey = document.createElement('button');
btnKey.className = 'btn-brutal';
btnKey.textContent = 'Buat Website Sekarang';
btnKey.onclick = () => generateWithClientKey(btnKey);
keyBox.appendChild(btnKey);
const oldKeyMsg = document.getElementById('api-key-message');
if (oldKeyMsg) oldKeyMsg.remove();
const keyMsg = document.createElement('div');
keyMsg.className = 'message ai';
keyMsg.id = 'api-key-message';
keyMsg.style.maxWidth = '92%';
keyMsg.innerHTML = '<span class="badge yellow">Nara (Nexora CS)</span>';
keyMsg.appendChild(keyBox);
chatBox.appendChild(keyMsg);
chatBox.scrollTop = chatBox.scrollHeight;


} else {
chatForm.style.display = 'flex';
}
}

function approveFlowchart() {
state.stage = 'uiux';
updateStageUI();
state.progress = 100;
updateProgressUI();
interactiveArea.innerHTML = '';
addAiMessage(mainAgent, `Flowchart disetujui! Citra (UI/UX Designer) menyiapkan mockup tampilan aplikasi dengan gaya "${state.answers.gaya || 'Neubrutalism'}":`, getUIUXHTML());
renderInteractiveControls();
saveStorage();
}

function requestFlowchartRevision() {
state.stage = 'flowchart-revisi';
interactiveArea.innerHTML = '';
chatForm.style.display = 'flex';
state.progress = 100;
updateProgressUI();
addAiMessage(mainAgent, `Bagian flowchart mana yang ingin diubah? Ketik di bawah.`);
}

function getUIUXHTML() {
const usaha = escHtml(state.answers.usaha || 'Usaha Anda');
const jenis = escHtml(state.answers.jenis || 'Aplikasi');
const fitur = escHtml(state.answers.fitur || 'Fitur utama');
const gayaRaw = state.answers.gaya || 'Neubrutalism';
const gaya = escHtml(gayaRaw);
const g = gayaRaw.toLowerCase();
let t;
if (g.includes('aurora')) t = {bg:'#0b1224',ink:'#e6edf7',muted:'#aebdd4',header:'linear-gradient(135deg,#0d9488,#7c3aed)',headerInk:'#fff',card:'rgba(255,255,255,.06)',line:'rgba(148,197,255,.22)',radius:'22px',cardRadius:'14px',btn:'linear-gradient(135deg,#14b8a6,#2563eb)',btnInk:'#fff',shadow:'0 16px 40px rgba(0,0,0,.5)',border:'1px solid rgba(148,197,255,.35)'};
else if (g.includes('brutal')) t = {bg:'#FFFDF5',ink:'#111',muted:'#444',header:'#FFD23F',headerInk:'#111',card:'#fff',line:'#111',radius:'0',cardRadius:'0',btn:'#88D498',btnInk:'#111',shadow:'5px 5px 0 #000',border:'3px solid #000'};
else if (g.includes('minimal')) t = {bg:'#ffffff',ink:'#111827',muted:'#6b7280',header:'#ffffff',headerInk:'#111827',card:'#f9fafb',line:'#e5e7eb',radius:'18px',cardRadius:'12px',btn:'#111827',btnInk:'#fff',shadow:'0 10px 30px rgba(0,0,0,.08)',border:'1px solid #e5e7eb'};
else if (g.includes('colorful') || g.includes('warna')) t = {bg:'#fff7ed',ink:'#1f2937',muted:'#6b7280',header:'linear-gradient(135deg,#f97316,#ec4899,#8b5cf6)',headerInk:'#fff',card:'#ffffff',line:'#fed7aa',radius:'22px',cardRadius:'16px',btn:'linear-gradient(135deg,#f97316,#ec4899)',btnInk:'#fff',shadow:'0 16px 40px rgba(249,115,22,.25)',border:'1px solid #fed7aa'};
else if (g.includes('cyber')) t = {bg:'#050505',ink:'#a5f3fc',muted:'#67e8f9',header:'#0a0a0a',headerInk:'#22d3ee',card:'rgba(34,211,238,.07)',line:'rgba(34,211,238,.45)',radius:'8px',cardRadius:'8px',btn:'#22d3ee',btnInk:'#000',shadow:'0 0 24px rgba(34,211,238,.35)',border:'1px solid rgba(34,211,238,.6)'};
else if (g.includes('gelap') || g.includes('dark')) t = {bg:'#111827',ink:'#f9fafb',muted:'#9ca3af',header:'#1f2937',headerInk:'#fff',card:'#1f2937',line:'#374151',radius:'18px',cardRadius:'14px',btn:'#2563eb',btnInk:'#fff',shadow:'0 16px 40px rgba(0,0,0,.45)',border:'1px solid #374151'};
else t = {bg:'#ffffff',ink:'#111827',muted:'#6b7280',header:'linear-gradient(135deg,#2563eb,#0ea5e9)',headerInk:'#fff',card:'#f8fafc',line:'#e2e8f0',radius:'20px',cardRadius:'14px',btn:'#2563eb',btnInk:'#fff',shadow:'0 16px 40px rgba(37,99,235,.18)',border:'1px solid #e2e8f0'};
const card = (judul,isi,aksi) => `<div style="background:${t.card};border:1px solid ${t.line};border-radius:${t.cardRadius};padding:12px"><b style="display:block;font-size:14px;margin-bottom:4px;color:${t.ink}">${judul}</b><span style="font-size:12px;color:${t.muted}">${isi}</span><div style="font-weight:900;margin-top:8px;color:${t.ink}">${aksi}</div></div>`;
return `
<div class="uiux-mockup">
<div style="border:${t.border};border-radius:${t.radius};box-shadow:${t.shadow};max-width:380px;margin:0 auto;overflow:hidden;background:${t.bg};color:${t.ink};font-family:Arial,sans-serif">
<div style="display:flex;justify-content:space-between;padding:6px 12px;font-size:11px;font-weight:700;background:#111;color:#fff"><span>09.41</span><span>Preview UI/UX - ${gaya}</span></div>
<div style="background:${t.header};color:${t.headerInk};padding:14px;font-weight:900;font-size:18px">${usaha}<div style="font-size:12px;font-weight:400;margin-top:2px">${jenis} untuk ${escHtml(state.answers.pengguna || 'pelanggan')}</div></div>
<div style="margin:12px;padding:10px 12px;border:1px solid ${t.line};border-radius:999px;background:${t.card};color:${t.muted};font-size:13px">Cari menu atau fitur...</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 12px 12px">
${card(fitur,'Fitur utama sesuai kebutuhan Anda','Mulai')}
${card('Katalog','Lihat semua menu dan harga','Lihat')}
${card('Keranjang','Atur pesanan dan total bayar','0 item')}
${card('Riwayat','Transaksi dan pesanan sebelumnya','Buka')}
</div>
<div style="margin:0 12px 12px;padding:12px;text-align:center;background:${t.btn};color:${t.btnInk};border-radius:999px;font-weight:900">Pesan Sekarang</div>
<div style="display:flex;justify-content:space-around;border-top:1px solid ${t.line};padding:10px 4px;font-size:12px;font-weight:700;color:${t.ink}"><span>Beranda</span><span>Menu</span><span>Keranjang</span><span>Profil</span></div>
</div>
</div>
`;
}



async function generateWithClientKey(btn) {
const a = state.answers;
const keyInput = document.getElementById('client-api-key');
const key = keyInput ? keyInput.value.trim() : '';
if (!key) {
addAiMessage(mainAgent, 'API key belum diisi. Masukkan API key Google AI Studio milik Anda di kolom di atas dulu, baru klik Buat Website Sekarang. Key itu hanya dipakai dari browser Anda dan tidak disimpan kami.');
return;
}
btn.disabled = true;
btn.textContent = 'AI sedang menulis kode website...';
try {
const prompt = `Tulis satu file HTML lengkap untuk website usaha "${a.usaha}" jenis ${a.jenis}, fitur utama ${a.fitur}, target pengguna ${a.pengguna}, gaya tampilan ${a.gaya}. Alur pemakaian: ${a.alur || '-'}. Pembayaran: ${a.pembayaran || '-'}. Konten: ${a.konten || '-'}. Prioritas fitur: ${a.prioritas || '-'}. Semua CSS dan JavaScript di dalam file yang sama, responsif HP dan laptop, semua tombol berfungsi, bahasa Indonesia, desain bagus dan modern. WAJIB tampilannya sama persis dengan preview UI/UX yang sudah disetujui klien: tema ${a.gaya} dengan warna, gaya header, kartu, tombol, dan navigasi bawah Beranda Menu Keranjang Profil yang sama seperti preview, susunan halaman sama: header nama usaha, pencarian, grid kartu fitur katalog keranjang riwayat, tombol Pesan Sekarang. Jangan ganti tema atau warna di luar preview. Jawab hanya kode HTML tanpa penjelasan dan tanpa markdown fence.`;
const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
method: 'POST',
headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
});
const data = await res.json();
if (!res.ok) throw new Error((data.error && data.error.message) || ('HTTP ' + res.status));
let code = '';
try { code = data.candidates[0].content.parts.map(p => p.text || '').join(''); } catch (e) {}
code = code.replace(/```html|```/g,'').trim();
if (!code.toLowerCase().includes('<html')) throw new Error('AI tidak menghasilkan HTML yang valid, coba lagi');
const url = URL.createObjectURL(new Blob([code], {type:'text/html'}));
const html = `<div class="summary-box"><h3>Website ${escHtml(a.usaha||'Anda')} Jadi</h3><p>Ditulis AI memakai API key Anda sendiri, langsung dari browser Anda.</p><iframe src="${url}" style="width:100%;height:520px;border:1px solid rgba(148,197,255,.35);border-radius:14px;background:#fff"></iframe><p><a href="${url}" download="index.html">Unduh Website (index.html)</a></p></div>`;
addAiMessage(mainAgent, 'Website selesai dibuat. Ini preview dan file-nya, langsung di chat ini:', html);
btn.textContent = 'Buat Ulang Website';
} catch (e) {
addAiMessage(mainAgent, 'Gagal membuat website: ' + e.message + '. Periksa API key Anda, pastikan dari Google AI Studio dan kuotanya masih ada, lalu coba lagi.');
btn.textContent = 'Buat Website Sekarang';
}
btn.disabled = false;
}

function approveUI() {
state.stage = 'selesai';
updateStageUI();
state.progress = 100;
updateProgressUI();
interactiveArea.innerHTML = '';
let finalSummary = `
<div class="summary-box">
<h3>Project Diterima!</h3>
<p><strong>Usaha:</strong> ${escHtml(state.answers.usaha || '-')}</p>
<p><strong>Jenis:</strong> ${escHtml(state.answers.jenis || '-')}</p>
<p><strong>Fitur:</strong> ${escHtml(state.answers.fitur || '-')}</p>
<p><strong>Gaya:</strong> ${escHtml(state.answers.gaya || '-')}</p>
<p><strong>Estimasi anggaran:</strong> ${escHtml(estimasiAnggaran(state.answers))}</p>
</div>
`;
addAiMessage(mainAgent, `Semua tahap selesai. Tim Nexora Studio siap eksekusi project Anda!`, finalSummary);
renderInteractiveControls();

archiveCurrentChat();
saveStorage();
renderHistoryUI();
}

function requestUIRevision() {
state.stage = 'uiux-revisi';
interactiveArea.innerHTML = '';
chatForm.style.display = 'flex';
state.progress = 100;
updateProgressUI();
addAiMessage(mainAgent, `Bagian desain UI/UX mana yang ingin diubah? Ketik di bawah.`);
}

function updateStageUI() {
document.querySelectorAll('.stage-tracker li').forEach(li => li.classList.remove('active'));
if (state.stage === 'curhat') {
document.getElementById('stage-curhat').classList.add('active');
} else if (state.stage === 'flowchart' || state.stage === 'flowchart-revisi') {
document.getElementById('stage-flowchart').classList.add('active');
} else if (state.stage === 'uiux' || state.stage === 'uiux-revisi') {
document.getElementById('stage-uiux').classList.add('active');
} else if (state.stage === 'selesai') {
document.getElementById('stage-selesai').classList.add('active');
}
}

function updateProgressUI() {
const pc = document.getElementById('progress-container');
if (pc) pc.style.display = state.stage === 'sapa' ? 'none' : 'block';
if (state.progress === undefined) {
state.progress = Math.min(100, Math.round((state.step / questions.length) * 100));
}
progressBarFill.style.width = `${state.progress}%`;
progressPercent.textContent = `${state.progress}%`;
progressBarFill.style.backgroundColor = '';
}

function archiveCurrentChat() {
if (state.archived) return;
if (state.messages.length > 0) {
state.archived = true;
const title = state.answers.usaha ? `Project: ${state.answers.usaha}` : `Chat ${new Date().toLocaleDateString()}`;
historyList.unshift({ title, messages: [...state.messages], answers: {...state.answers}, date: new Date().toLocaleTimeString() });
}
}

function handleNewChatClick() {
if (state.messages.length > 0) {
const confirmNew = confirm('Mulai percakapan baru? Percakapan saat ini akan diarsipkan ke riwayat.');
if (!confirmNew) return;
archiveCurrentChat();
}
state = { step: 0, answers: {}, messages: [], stage: 'sapa', recIndices: {}, progress: 0 };
chatBox.innerHTML = '';
interactiveArea.innerHTML = '';
chatForm.style.display = 'flex';
addAiMessage(mainAgent, 'Halo, selamat datang di Nexora Studio. Saya Nara, CS yang akan membantu Anda. Silakan curhat dulu, Anda ingin membuat website atau aplikasi seperti apa? Ceritakan bebas saja, nanti saya periksa kelengkapannya.');
updateStageUI();
updateProgressUI();
saveStorage();
renderHistoryUI();
}

function renderHistoryUI() {
if (historyList.length > 0) {
historyPanel.style.display = 'block';
historyUl.innerHTML = '';
historyList.forEach((item, idx) => {
const li = document.createElement('li');
li.className = 'history-item';
li.innerHTML = `<span>${escHtml(item.title)}</span> <small>${escHtml(item.date)}</small>`;
const delBtn = document.createElement('button');
delBtn.textContent = 'Hapus';
delBtn.title = 'Hapus riwayat ini';
delBtn.style.cssText = 'background:#ef4444;color:#fff;border:0;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;margin-left:8px';
delBtn.onclick = (e) => {
e.stopPropagation();
if (!confirm('Hapus riwayat chat ini?')) return;
historyList.splice(idx, 1);
localStorage.setItem('nexora_history_aurora_wa_v2', JSON.stringify(historyList));
renderHistoryUI();
};
li.appendChild(delBtn);
li.onclick = () => loadHistoryItem(idx);
historyUl.appendChild(li);
});
} else {
historyPanel.style.display = 'none';
}
}

function loadHistoryItem(idx) {
const item = historyList[idx];
if (item) {
state = { step: questions.length, answers: {...item.answers}, messages: [...item.messages], stage: 'selesai', recIndices: {}, progress: 100, archived: true };
renderAll();
}
}

function resetApp() {
localStorage.removeItem('nexora_state_aurora_wa_v2');
historyList = [];
localStorage.removeItem('nexora_history_aurora_wa_v2');
state = { step: 0, answers: {}, messages: [], stage: 'sapa', recIndices: {}, progress: 0 };
chatBox.innerHTML = '';
interactiveArea.innerHTML = '';
chatForm.style.display = 'flex';
addAiMessage(mainAgent, 'Halo, selamat datang di Nexora Studio. Saya Nara, CS yang akan membantu Anda. Silakan curhat dulu, Anda ingin membuat website atau aplikasi seperti apa? Ceritakan bebas saja, nanti saya periksa kelengkapannya.');
updateStageUI();
updateProgressUI();
saveStorage();
renderHistoryUI();
}

function initSpeechRecognition() {
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SpeechRecognition) {
btnMic.onclick = () => {
micStatus.style.display = 'block';
micStatus.textContent = 'Maaf, browser Anda tidak mendukung fitur suara (SpeechRecognition). Silakan ketik manual.';
};
return;
}

const recognition = new SpeechRecognition();
recognition.lang = 'id-ID';
recognition.interimResults = false;
recognition.maxAlternatives = 1;

btnMic.onclick = () => {
try {
recognition.start();
} catch (e) {
// already started
}
};

recognition.onstart = () => {
micStatus.style.display = 'block';
micStatus.textContent = 'Mendengarkan suara Anda (Bahasa Indonesia)... Silakan bicara.';
btnMic.classList.add('red');
};

recognition.onresult = (event) => {
const transcript = event.results[0][0].transcript;
chatInput.value = transcript;
micStatus.textContent = `Suara diterima: "${transcript}". Periksa teks di kolom atau langsung klik Kirim.`;
};

recognition.onerror = (event) => {
micStatus.style.display = 'block';
if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
micStatus.textContent = 'Izin mikrofon ditolak. Periksa pengaturan izin browser Anda atau ketik manual.';
} else {
micStatus.textContent = `Error mikrofon (${event.error}). Silakan ketik manual.`;
}
btnMic.classList.remove('red');
};

recognition.onend = () => {
btnMic.classList.remove('red');
};
}

init();
