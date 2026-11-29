// 1. KONFIGURASI & SELEKTOR DOM
const DATA_URL = "data/product.json"; // Pastikan sama persis dengan nama file di folder data/
const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");

let products = [];
let activeCategory = "Semua";

// Cek di console (untuk Evidence E04)
console.log({ catalogStatus, produkGrid, produkRingkasan, produkUnggulan });

// 2. FUNCTION setStatus() UNTUK MENGATUR TAMPILAN STATUS UI (LOADING, SUCCESS, ERROR)
function setStatus(state, message) {
  catalogStatus.className = "catalog-status";
  if (state) {
    catalogStatus.classList.add(state);
  }
  catalogStatus.textContent = message;
}

// 3. FUNCTION FETCH DATA PRODUK DARI JSON SECARA ASYNCHRONOUS
async function loadProducts() {
  try {
    setStatus("loading", "Memuat data produk...");

    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    products = await response.json();

    const unggulan = products.filter((p) => p.featured).map((p) => p.name);
    produkUnggulan.textContent = unggulan.length > 0
      ? `Produk Unggulan: ${unggulan.join(", ")}`
      : "Belum ada produk unggulan.";

    renderProducts(products);
    setStatus("success", `${products.length} produk berhasil dimuat.`);
  } catch (error) {
    console.error("Detail Error:", error);
    setStatus("error", `Gagal memuat produk: ${error.message}`);
  }
}

// 4. FUNCTION renderProducts() UNTUK MERENDER DAFTAR KARTU PRODUK KE DOM
function renderProducts(items) {
  produkGrid.replaceChildren();

  if (items.length === 0) {
    produkGrid.append(createEmptyState());
    produkRingkasan.textContent = "0 produk ditemukan.";
    setStatus("success", "Request berhasil, tetapi data kosong.");
    return;
  }

  items.forEach((product) => {
    produkGrid.append(createProductCard(product));
  });

  produkRingkasan.textContent = `${items.length} produk ditampilkan.`;
}

// Fungsi pembantu untuk memformat angka harga ke dalam format mata uang Rupiah
function formatRupiah(nilai) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

// Fungsi pembantu untuk menentukan label dan warna badge berdasarkan jumlah stok
function statusStok(stok) {
  if (stok === 0) {
    return { label: "Habis", className: "empty" };
  }

  if (stok <= 5) {
    return { label: "Stok terbatas", className: "warning" };
  }

  return { label: "Tersedia", className: "" };
}

// Fungsi untuk membuat elemen kartu produk (card) secara dinamis ke DOM
function createProductCard(product) {
  const card = document.createElement("article");
  card.classList.add("product-card");

  const title = document.createElement("h3");
  title.textContent = product.name;

  const category = document.createElement("p");
  category.classList.add("category-note");
  category.textContent = product.category;

  const price = document.createElement("p");
  price.classList.add("price");
  price.textContent = formatRupiah(product.price);

  const stock = document.createElement("span");
  const status = statusStok(product.stock);
  stock.classList.add("stock-badge");
  if (status.className) {
    stock.classList.add(status.className);
  }
  stock.textContent = status.label;

  card.append(title, category, price, stock);
  return card;
}

// Fungsi membuat tampilan saat produk kosong (Empty State)
function createEmptyState() {
  const emptyBox = document.createElement("div");
  emptyBox.className = "empty-state";
  emptyBox.innerHTML = `<p>Tidak ada produk yang tersedia untuk kategori ini.</p>`;
  return emptyBox;
}

// 5. FUNCTION applyFilter() UNTUK MENYARING PRODUK BERDASARKAN KATEGORI
function applyFilter(category) {
  activeCategory = category;
  const filtered = category === "Semua"
    ? products
    : products.filter((product) => product.category === category);

  renderProducts(filtered);
}

// 6. EVENT LISTENER TOMBOL FILTER & EKSEKUSI AWAL LOAD DATA
tombolFilter.forEach((button) => {
  button.addEventListener("click", (event) => {
    tombolFilter.forEach((item) => item.classList.remove("is-active"));
    event.currentTarget.classList.add("is-active");
    applyFilter(event.currentTarget.dataset.filter ?? "Semua");
  });
});

loadProducts();