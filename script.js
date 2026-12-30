const WA = "6287888180055"; // nomor WhatsApp kafe (format internasional)

const menu = {
  "Kopi": [
    {e:"☕",n:"Espresso",d:"Shot pekat dengan crema tebal.",p:15000},
    {e:"🥛",n:"Kopi Susu Senja",d:"Kopi, susu segar, gula aren.",p:22000},
    {e:"🍫",n:"Mocha",d:"Espresso, cokelat, susu steam.",p:26000},
    {e:"🧊",n:"V60 Single Origin",d:"Seduh manual, rasa bersih.",p:28000}
  ],
  "Non-Kopi": [
    {e:"🍵",n:"Matcha Latte",d:"Matcha premium dengan susu.",p:25000},
    {e:"🍋",n:"Lemon Tea",d:"Teh segar dengan lemon.",p:16000},
    {e:"🍓",n:"Strawberry Smoothie",d:"Stroberi, yogurt, es.",p:24000},
    {e:"🍈",n:"Lychee Tea",d:"Teh hitam dingin dengan sirup dan buah leci utuh.",p:18000},
    {e:"🍑",n:"Peach Tea",d:"Teh manis aromatik dengan rasa buah persik segar.",p:18000},
    {e:"🍹",n:"Virgin Mojito / Squash",d:"Soda dingin dengan perasan jeruk nipis, daun mint, dan sirup buah.",p:19000},
    {e:"💧",n:"Air Mineral (Botol)",d:"Air mineral kemasan 600 ml.",p:6000}
  ],
  "Makanan": [
    {e:"🥐",n:"Croissant",d:"Renyah, butter harum.",p:20000},
    {e:"🍟",n:"Kentang Goreng",d:"Dengan saus sambal & mayo.",p:18000},
    {e:"🍝",n:"Spaghetti Aglio Olio",d:"Pedas gurih, bawang putih.",p:35000},
    {e:"🍰",n:"Cheesecake",d:"Lembut, manis pas.",p:27000},
    {e:"🥟",n:"Mix Platter",d:"Sosis, nugget, kentang goreng, saus.",p:25000},
    {e:"🧇",n:"Choco Cheese Toast",d:"Roti panggang renyah topping cokelat keju.",p:20000},
    {e:"🍛",n:"Chicken Katsu Bowl",d:"Nasi hangat, ayam katsu, saus teriyaki.",p:28000},
    {e:"🍚",n:"Nasi Goreng Spesial",d:"Gurih dengan telur mata sapi & ayam.",p:25000}
  ]
};

const rp = n => "Rp " + n.toLocaleString("id-ID");
const bukaWA = teks => window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(teks), "_blank");

/* ===== Halaman Layanan: menu + pencarian + keranjang ===== */
const grid = document.getElementById("grid");
if (grid) {
  const tabs = document.getElementById("tabs");
  const cari = document.getElementById("cari");
  const cart = {};
  let kategori = "Kopi";

  function tampil(kat){
    kategori = kat;
    const q = cari.value.trim().toLowerCase();
    const daftar = (q ? Object.keys(menu) : [kat]).flatMap(k =>
      menu[k].map((m,i) => ({m,i,k}))
    ).filter(x => (x.m.n + " " + x.m.d).toLowerCase().includes(q));
    grid.innerHTML = daftar.map(({m,i,k}) =>
      `<div class="item"><div class="emoji">${m.e}</div><h3>${m.n}</h3><p>${m.d}</p><div class="price">${rp(m.p)}</div>
       <button class="btn pesan-btn" data-kat="${k}" data-i="${i}">+ Pesan</button></div>`
    ).join("") || "<p>Menu tidak ditemukan. Coba kata lain.</p>";
    [...tabs.children].forEach(t => t.classList.toggle("active", !q && t.textContent === kat));
  }

  Object.keys(menu).forEach(k => {
    const b = document.createElement("button");
    b.className = "tab"; b.textContent = k;
    b.onclick = () => { cari.value = ""; tampil(k); };
    tabs.appendChild(b);
  });
  cari.addEventListener("input", () => tampil(kategori));
  tampil("Kopi");

  grid.addEventListener("click", e => {
    const b = e.target.closest(".pesan-btn");
    if(!b) return;
    const m = menu[b.dataset.kat][b.dataset.i];
    if(!cart[m.n]) cart[m.n] = {n:m.n, p:m.p, qty:0};
    cart[m.n].qty++;
    renderCart();
  });

  document.getElementById("daftar").addEventListener("click", e => {
    const b = e.target.closest("button");
    if(!b) return;
    const n = b.dataset.n;
    cart[n].qty += Number(b.dataset.d);
    if(cart[n].qty <= 0) delete cart[n];
    renderCart();
  });

  function renderCart(){
    const items = Object.values(cart);
    document.getElementById("keranjang").style.display = items.length ? "block" : "none";
    document.getElementById("daftar").innerHTML = items.map(c =>
      `<div class="baris"><span>${c.n}</span>
        <span class="qty"><button data-n="${c.n}" data-d="-1">−</button><span>${c.qty}</span><button data-n="${c.n}" data-d="1">+</button></span></div>`
    ).join("");
    const total = items.reduce((s,c) => s + c.p*c.qty, 0);
    document.getElementById("total").textContent = "Total: " + rp(total);
  }

  document.getElementById("kirimPesanan").onclick = () => {
    const items = Object.values(cart);
    const nama = document.getElementById("namaPemesan").value.trim();
    if(!items.length) return;
    if(!nama){ alert("Isi nama atau nomor meja dulu ya."); return; }
    const total = items.reduce((s,c) => s + c.p*c.qty, 0);
    const baris = items.map(c => `- ${c.n} x${c.qty} = ${rp(c.p*c.qty)}`).join("\n");
    bukaWA(`Halo The Vara Room, saya ingin memesan:\n${baris}\n\nTotal: ${rp(total)}\nAtas nama: ${nama}`);
  };
}

/* ===== Halaman Kontak: form ke WhatsApp ===== */
const tombolKirim = document.getElementById("kirim");
if (tombolKirim) {
  tombolKirim.onclick = () => {
    const nama = document.getElementById("nama").value.trim();
    const email = document.getElementById("email").value.trim();
    const isi = document.getElementById("isi").value.trim();
    const out = document.getElementById("pesan");
    if(!nama || !isi){ out.textContent = "Mohon isi nama dan pesan."; return; }
    bukaWA(`Halo The Vara Room, saya ${nama}${email ? " (" + email + ")" : ""}.\n${isi}`);
    out.textContent = "Membuka WhatsApp... tekan kirim di WhatsApp untuk menyelesaikan.";
  };
}

/* ===== Waktu Indonesia bagian barat (WIB) ===== */
function sekarangWIB(){
  const iso = new Date(Date.now() + 7*60*60*1000).toISOString();
  return { tanggal: iso.slice(0,10), jam: iso.slice(11,16) };
}

/* ===== Beranda: status buka/tutup ===== */
const status = document.getElementById("status");
if (status) {
  const cekStatus = () => {
    const { jam } = sekarangWIB();
    const buka = jam >= "09:00" && jam < "22:00";
    status.textContent = buka ? "🟢 Buka sekarang, sampai 22.00 WIB" : "🔴 Sedang tutup, buka pukul 09.00 WIB";
  };
  cekStatus();
  setInterval(cekStatus, 60000);
}

/* ===== Halaman Kontak: reservasi meja ===== */
const tombolReservasi = document.getElementById("rKirim");
if (tombolReservasi) {
  document.getElementById("rTanggal").min = sekarangWIB().tanggal;
  tombolReservasi.onclick = () => {
    const nilai = id => document.getElementById(id).value.trim();
    const nama = nilai("rNama"), tanggal = nilai("rTanggal"), jam = nilai("rJam"), orang = Number(nilai("rOrang"));
    const out = document.getElementById("rPesan");
    const kini = sekarangWIB();
    if(!nama || !tanggal || !jam){ out.textContent = "Mohon isi nama, tanggal, dan jam."; return; }
    if(!Number.isInteger(orang) || orang < 1){ out.textContent = "Jumlah orang minimal 1."; return; }
    if(jam < "09:00" || jam >= "22:00"){ out.textContent = "Pilih jam antara 09.00 dan 22.00 WIB."; return; }
    if(tanggal < kini.tanggal || (tanggal === kini.tanggal && jam <= kini.jam)){ out.textContent = "Waktu tersebut sudah lewat."; return; }
    const tgl = tanggal.split("-").reverse().join("/");
    bukaWA(`Halo The Vara Room, saya ingin reservasi meja.\nNama: ${nama}\nTanggal: ${tgl}\nJam: ${jam} WIB\nJumlah: ${orang} orang`);
    out.textContent = "Membuka WhatsApp... tekan kirim untuk menyelesaikan.";
  };
}

/* ===== Semua halaman: tahun di footer ===== */
document.getElementById("tahun").textContent = new Date().getFullYear();
