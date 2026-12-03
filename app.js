// Sistem Buku Tamu SMK TI DWIGUNA - QR Code + pencatatan kedatangan
const STORAGE_KEY = "dataTamu";
const form = document.getElementById("formTamu");
const daftar = document.getElementById("daftarTamu");
const total = document.getElementById("total");
const tombolSimpan = form.querySelector(".btn-simpan");

let dataTamu = loadData();
let scanner = null;
let scannerAktif = false;

function loadData() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function simpanData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(dataTamu));
  tampilkanData();
}
function buatKode() {
  return "TAMU-" + Date.now().toString(36).toUpperCase() + "-" +
    Math.random().toString(36).slice(2, 7).toUpperCase();
}
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}
function formatWaktu(value) {
  if (!value) return "-";
  return new Date(value).toLocaleString("id-ID", {
    dateStyle: "short", timeStyle: "short"
  });
}

form.addEventListener("submit", function (e) {
  e.preventDefault();

  if (typeof QRCode === "undefined") {
    alert("Library QR Code belum berhasil dimuat. Periksa koneksi internet lalu refresh halaman.");
    return;
  }

  tombolSimpan.disabled = true;
  tombolSimpan.textContent = "MENYIMPAN...";

  const tamuBaru = {
    id: buatKode(),
    nama: document.getElementById("nama").value.trim(),
    instansi: document.getElementById("instansi").value.trim(),
    hp: document.getElementById("hp").value.trim(),
    tujuan: document.getElementById("tujuan").value.trim(),
    keperluan: document.getElementById("keperluan").value.trim(),
    waktu: new Date().toISOString(),
    waktuKedatangan: null
  };

  if (!tamuBaru.nama || !tamuBaru.instansi || !tamuBaru.hp ||
      !tamuBaru.tujuan || !tamuBaru.keperluan) {
    alert("Mohon lengkapi semua formulir.");
    tombolSimpan.disabled = false;
    tombolSimpan.textContent = "SIMPAN DATA TAMU";
    return;
  }

  dataTamu.unshift(tamuBaru);
  simpanData();
  buatQR(tamuBaru);
  form.reset();

  tombolSimpan.textContent = "✓ BERHASIL DISIMPAN";
  setTimeout(() => {
    tombolSimpan.textContent = "SIMPAN DATA TAMU";
    tombolSimpan.disabled = false;
  }, 1200);
});

function buatQR(tamu) {
  const card = document.getElementById("qrCard");
  const area = document.getElementById("qrcode");
  area.innerHTML = "";

  const isiQR = JSON.stringify({
    aplikasi: "BUKU_TAMU_SMK_TI_DWIGUNA",
    id: tamu.id
  });

  new QRCode(area, {
    text: isiQR,
    width: 210,
    height: 210,
    correctLevel: QRCode.CorrectLevel.H
  });

  document.getElementById("qrNama").textContent =
    `${tamu.nama} — ${tamu.id}`;
  card.style.display = "block";

  document.getElementById("downloadQr").onclick = function () {
    const canvas = area.querySelector("canvas");
    const image = area.querySelector("img");
    const url = canvas ? canvas.toDataURL("image/png") : (image ? image.src : "");
    if (!url) {
      alert("QR Code belum siap diunduh. Coba beberapa detik lagi.");
      return;
    }
    const link = document.createElement("a");
    link.href = url;
    link.download = `QR-${tamu.id}.png`;
    link.click();
  };
  card.scrollIntoView({ behavior: "smooth", block: "center" });
}

function tampilkanData() {
  total.textContent = dataTamu.length;
  daftar.innerHTML = "";

  if (!dataTamu.length) {
    daftar.innerHTML = '<tr><td colspan="9" style="text-align:center;">Belum ada data pengunjung.</td></tr>';
    return;
  }

  dataTamu.forEach((tamu, index) => {
    const baris = document.createElement("tr");
    const values = [
      index + 1,
      formatWaktu(tamu.waktu),
      tamu.nama,
      tamu.instansi,
      tamu.hp,
      tamu.tujuan,
      tamu.keperluan
    ];

    values.forEach(value => {
      const td = document.createElement("td");
      td.textContent = value ?? "";
      baris.appendChild(td);
    });

    const status = document.createElement("td");
    status.textContent = tamu.waktuKedatangan
      ? "Sudah datang (" + formatWaktu(tamu.waktuKedatangan) + ")"
      : "Belum datang";
    status.style.color = tamu.waktuKedatangan ? "#15803d" : "#b45309";
    baris.appendChild(status);

    const aksi = document.createElement("td");
    const hapus = document.createElement("button");
    hapus.textContent = "Hapus";
    hapus.className = "btn-hapus";
    hapus.type = "button";
    hapus.addEventListener("click", () => {
      if (confirm(`Hapus data tamu ${tamu.nama}?`)) {
        dataTamu = dataTamu.filter(item => item.id !== tamu.id);
        simpanData();
      }
    });
    aksi.appendChild(hapus);
    baris.appendChild(aksi);
    daftar.appendChild(baris);
  });
}

function tampilPesanScan(teks, sukses = false) {
  const el = document.getElementById("scanMessage");
  el.textContent = teks;
  el.style.background = sukses ? "#dcfce7" : "#f1f5f9";
  el.style.color = sukses ? "#166534" : "#334155";
}
function prosesScan(teksQR) {
  let id;
  try {
    const data = JSON.parse(teksQR);
    if (data.aplikasi !== "BUKU_TAMU_SMK_TI_DWIGUNA" || !data.id) {
      throw new Error("QR Code bukan milik Buku Tamu SMK TI DWIGUNA.");
    }
    id = data.id;
  } catch (error) {
    if (String(teksQR).startsWith("TAMU-")) id = String(teksQR).trim();
    else {
      tampilPesanScan(error.message || "QR Code tidak valid.");
      return;
    }
  }

  const tamu = dataTamu.find(item => item.id === id);
  if (!tamu) {
    tampilPesanScan("Data tamu tidak ditemukan di penyimpanan browser ini. Pastikan QR dibuat pada browser/perangkat yang sama.");
    return;
  }
  if (tamu.waktuKedatangan) {
    tampilPesanScan(`${tamu.nama} sudah tercatat datang pada ${formatWaktu(tamu.waktuKedatangan)}.`);
    return;
  }

  tamu.waktuKedatangan = new Date().toISOString();
  simpanData();
  tampilPesanScan(`Berhasil! Kedatangan ${tamu.nama} tercatat pada ${formatWaktu(tamu.waktuKedatangan)}.`, true);
}

document.getElementById("manualCheckin").addEventListener("click", () => {
  const value = document.getElementById("manualCode").value.trim();
  if (!value) {
    tampilPesanScan("Masukkan isi QR Code terlebih dahulu.");
    return;
  }
  prosesScan(value);
  document.getElementById("manualCode").value = "";
});

document.getElementById("startScan").addEventListener("click", mulaiScan);
document.getElementById("stopScan").addEventListener("click", hentikanScan);

async function mulaiScan() {
  if (typeof Html5Qrcode === "undefined") {
    tampilPesanScan("Library scanner belum termuat. Periksa internet dan refresh halaman.");
    return;
  }
  if (scannerAktif) return;

  try {
    scanner = new Html5Qrcode("reader");
    const cameras = await Html5Qrcode.getCameras();
    if (!cameras.length) throw new Error("Kamera tidak ditemukan.");
    const kamera = cameras.find(c => /back|rear|environment/i.test(c.label)) || cameras[0];

    await scanner.start(
      kamera.id,
      { fps: 10, qrbox: { width: 230, height: 230 } },
      async decodedText => {
        prosesScan(decodedText);
        await hentikanScan();
      },
      () => {}
    );

    scannerAktif = true;
    document.getElementById("startScan").disabled = true;
    document.getElementById("stopScan").disabled = false;
    tampilPesanScan("Kamera aktif. Arahkan ke QR Code tamu.");
  } catch (error) {
    scanner = null;
    tampilPesanScan(error.message || "Kamera tidak dapat dibuka. Izinkan akses kamera dan gunakan localhost atau HTTPS.");
  }
}

async function hentikanScan() {
  if (scanner && scannerAktif) {
    try {
      await scanner.stop();
      await scanner.clear();
    } catch (error) {
      // Kamera mungkin sudah berhenti.
    }
  }
  scanner = null;
  scannerAktif = false;
  document.getElementById("startScan").disabled = false;
  document.getElementById("stopScan").disabled = true;
}

tampilkanData();
