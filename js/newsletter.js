"use strict";

(() => {
  const newsletterForm = document.querySelector("#form-newsletter");
  const emailInput = document.querySelector("#newsletter-email");
  const emailError = document.querySelector("#newsletter-email-error");
  const feedback = document.querySelector("#newsletter-feedback");
  const NEWSLETTER_KEY = "kopi-zaramaraz-newsletter";

  if (!newsletterForm || !emailInput) return;

  function validasiNewsletter() {
    emailInput.setCustomValidity("");
    let pesan = "";

    if (emailInput.validity.valueMissing) {
      pesan = "Alamat email wajib diisi.";
    } else if (emailInput.validity.typeMismatch) {
      pesan = "Masukkan format email yang benar.";
    }

    emailInput.setCustomValidity(pesan);
    emailInput.setAttribute("aria-invalid", pesan ? "true" : "false");
    if (emailError) emailError.textContent = pesan;
    return pesan === "";
  }

  emailInput.addEventListener("input", validasiNewsletter);

  newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validasiNewsletter() || !newsletterForm.checkValidity()) {
      feedback.textContent = "Periksa kembali email newsletter Anda.";
      feedback.classList.remove("success");
      emailInput.focus();
      return;
    }

    localStorage.setItem(
      NEWSLETTER_KEY,
      JSON.stringify({ email: emailInput.value.trim(), subscribedAt: new Date().toISOString() })
    );

    feedback.textContent = `Terima kasih! ${emailInput.value.trim()} terdaftar untuk promo Kopi Zaramaraz.`;
    feedback.classList.add("success");
    newsletterForm.reset();
    emailInput.setAttribute("aria-invalid", "false");
  });
})();