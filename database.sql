-- Skema database MySQL untuk pengembangan versi multi-perangkat.
-- Versi HTML/CSS/JavaScript pada paket ini menyimpan data di localStorage browser,
-- sehingga file SQL ini belum terhubung otomatis tanpa backend/API.

CREATE DATABASE IF NOT EXISTS buku_tamu_sekolah
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE buku_tamu_sekolah;

CREATE TABLE IF NOT EXISTS tamu (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kode_tamu VARCHAR(80) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL,
  asal VARCHAR(150) NULL,
  nomor_hp VARCHAR(25) NULL,
  tujuan VARCHAR(150) NOT NULL,
  pihak_dituju VARCHAR(100) NULL,
  waktu_daftar DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  waktu_kedatangan DATETIME NULL,
  status ENUM('belum_datang','sudah_datang') NOT NULL DEFAULT 'belum_datang'
) ENGINE=InnoDB;
