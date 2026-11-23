"use strict";

const form = document.querySelector("#form-kontak");
const preview = document.querySelector("#preview-form");
const formFeedback = document.querySelector("#form-feedback");
const btnSimpanPreferensi = document.querySelector("#btn-simpan-preferensi");
const btnHapusPreferensi = document.querySelector("#btn-hapus-preferensi");

const fieldIds = ["nama", "telepon", "email", "paket", "pesan", "setuju"];
const fields = fieldIds
  .map((id) => document.querySelector(`#${id}`))
  .filter(Boolean);
const topikInputs = document.querySelectorAll('input[name="topik"]');
const topikError = document.querySelector("#topik-error");

const STORAGE_KEY = "kopi-zaramaraz-preferensi-kontak";

// Cek elemen ditemukan (Evidence PW1-P12-E04)
console.log("Fields ditemukan:", fields);

function getFieldError(field) {
  const validity = field.validity;
  if (validity.valueMissing) return "Bagian ini wajib diisi.";
  if (validity.typeMismatch) return "Format data belum sesuai.";
  if (validity.tooShort) return `Isi minimal ${field.minLength} karakter.`;
  if (validity.patternMismatch) return "Format nomor telepon belum sesuai (contoh: 081234567890).";
  return "";
}

function tampilkanError(field, pesan) {
  const error = document.querySelector(`#${field.id}-error`);
  field.setCustomValidity(pesan);
  field.setAttribute("aria-invalid", pesan ? "true" : "false");
  if (error) {
    error.textContent = pesan;
  }
}

function validasiField(field) {
  field.setCustomValidity("");
  const pesan = getFieldError(field);
  tampilkanError(field, pesan);
  return pesan === "";
}

function validasiTopik() {
  const topikValid = Array.from(topikInputs).some((input) => input.checked);
  if (topikError) {
    topikError.textContent = topikValid ? "" : "Pilih salah satu topik pertanyaan.";
  }
  return topikValid;
}

function tampilkanPreview() {
  const data = new FormData(form);
  preview.textContent = [
    `Nama: ${data.get("nama")}`,
    `Nomor Telepon: ${data.get("telepon")}`,
    `Email: ${data.get("email")}`,
    `Paket: ${data.get("paket")}`,
    `Topik: ${data.get("topik")}`,
    `Pesan: ${data.get("pesan")}`,
  ].join("\n");

  formFeedback.textContent = "Form valid. Preview berhasil dibuat.";
  formFeedback.classList.add("success");
}

function simpanPreferensi() {
  const data = new FormData(form);
  const preferensi = {
    paket: data.get("paket") ?? "",
    topik: data.get("topik") ?? "",
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(preferensi));
  formFeedback.textContent = "Preferensi paket & topik berhasil disimpan ke localStorage.";
  formFeedback.classList.add("success");
}

function muatPreferensi() {
  try {
    const tersimpan = localStorage.getItem(STORAGE_KEY);
    if (!tersimpan) return;

    const preferensi = JSON.parse(tersimpan);
    const paketSelect = document.querySelector("#paket");
    if (paketSelect) {
      paketSelect.value = preferensi.paket ?? "";
    }

    if (preferensi.topik) {
      const topikRadio = document.querySelector(`input[name="topik"][value="${preferensi.topik}"]`);
      if (topikRadio) topikRadio.checked = true;
    }
  } catch (error) {
    console.warn("Preferensi tidak valid.", error);
    localStorage.removeItem(STORAGE_KEY);
  }
}

function hapusPreferensi() {
  localStorage.removeItem(STORAGE_KEY);
  const paketSelect = document.querySelector("#paket");
  if (paketSelect) paketSelect.value = "";
  topikInputs.forEach((input) => {
    input.checked = false;
  });

  formFeedback.textContent = "Preferensi lokal telah dihapus.";
  formFeedback.classList.remove("success");
}

if (form) {
  // Validasi real-time saat pengguna mengetik/mengubah isian
  fields.forEach((field) => {
    const eventName = field.tagName === "SELECT" || field.type === "checkbox" ? "change" : "input";
    field.addEventListener(eventName, () => validasiField(field));
  });

  topikInputs.forEach((input) => {
    input.addEventListener("change", validasiTopik);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const semuaValid = fields.map((field) => validasiField(field)).every(Boolean);
    const topikValid = validasiTopik();

    if (!semuaValid || !topikValid || !form.checkValidity()) {
      formFeedback.textContent = "Periksa kembali bagian yang ditandai merah.";
      formFeedback.classList.remove("success");
      form.reportValidity();
      form.querySelector(":invalid")?.focus();
      return;
    }

    simpanPreferensi();
    tampilkanPreview();
  });

  btnSimpanPreferensi?.addEventListener("click", simpanPreferensi);
  btnHapusPreferensi?.addEventListener("click", hapusPreferensi);

  muatPreferensi();
}