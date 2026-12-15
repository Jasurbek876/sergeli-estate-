// ===== Data: property listings =====
// deal: "sale" or "rent" (rent price is per month)
// type: apartment / house / commercial / land
const properties = [
  { id: 1,  title: "2-Room Apartment, New Building", type: "apartment",  deal: "sale", price: 48000,  rooms: 2, area: 58,  floor: "5/9",     district: "Sergeli",       emoji: "🏢", desc: "Modern renovation, furniture and appliances included. School and shops nearby." },
  { id: 2,  title: "3-Room Apartment",               type: "apartment",  deal: "sale", price: 62000,  rooms: 3, area: 78,  floor: "3/5",     district: "Sergeli",       emoji: "🏢", desc: "Brick building, warm, sunny side, two balconies." },
  { id: 3,  title: "1-Room Apartment",               type: "apartment",  deal: "rent", price: 300,    rooms: 1, area: 35,  floor: "2/4",     district: "Sergeli",       emoji: "🏢", desc: "Long-term rent, air conditioner and washing machine included." },
  { id: 4,  title: "House with Garden",              type: "house",      deal: "sale", price: 120000, rooms: 5, area: 180, floor: "2 floors", district: "Sergeli",      emoji: "🏡", desc: "600 m² plot, garage, gas, water and electricity connected." },
  { id: 5,  title: "4-Room Apartment",               type: "apartment",  deal: "sale", price: 85000,  rooms: 4, area: 105, floor: "7/12",    district: "Chilanzar",     emoji: "🏢", desc: "Spacious apartment in a new complex, parking, security." },
  { id: 6,  title: "2-Room Apartment",               type: "apartment",  deal: "rent", price: 450,    rooms: 2, area: 60,  floor: "4/9",     district: "Yakkasaray",    emoji: "🏢", desc: "Furniture, appliances, internet. Families with children welcome." },
  { id: 7,  title: "Street-Front Shop",              type: "commercial", deal: "sale", price: 95000,  rooms: 2, area: 70,  floor: "1/9",     district: "Sergeli",       emoji: "🏬", desc: "Separate entrance, heavy foot traffic, suits any business." },
  { id: 8,  title: "Office Space",                   type: "commercial", deal: "rent", price: 800,    rooms: 3, area: 90,  floor: "2/5",     district: "Mirabad",       emoji: "🏬", desc: "Renovated, air conditioning, customer parking." },
  { id: 9,  title: "Land Plot, 800 m²",              type: "land",       deal: "sale", price: 40000,  rooms: 0, area: 800, floor: "—",       district: "Sergeli",       emoji: "🌳", desc: "Zoned for a private house, flat, all utilities nearby." },
  { id: 10, title: "House for Rent",                 type: "house",      deal: "rent", price: 900,    rooms: 4, area: 150, floor: "1 floor", district: "Yunusabad",     emoji: "🏡", desc: "Courtyard, summer kitchen, furnished. Great for a family." },
  { id: 11, title: "1-Room Apartment",               type: "apartment",  deal: "sale", price: 32000,  rooms: 1, area: 38,  floor: "6/9",     district: "Sergeli",       emoji: "🏢", desc: "New building, unfinished interior, close to the metro." },
  { id: 12, title: "Renovated 3-Room Apartment",     type: "apartment",  deal: "sale", price: 70000,  rooms: 3, area: 85,  floor: "8/16",    district: "Mirzo-Ulugbek", emoji: "🏢", desc: "Designer renovation, panoramic windows, city view." }
];

// ===== Property photos =====
// To use your own photos: put files in an img/ folder and write e.g. "img/flat1.jpg"
const unsplash = id => `https://images.unsplash.com/${id}?w=800&q=80`;
const photos = {
  1:  unsplash("photo-1522708323590-d24dbb6b0267"),
  2:  unsplash("photo-1560448204-e02f11c3d0e2"),
  3:  unsplash("photo-1493809842364-78817add7ffb"),
  4:  unsplash("photo-1568605114967-8130f3a36994"),
  5:  unsplash("photo-1484154218962-a197022b5858"),
  6:  unsplash("photo-1502672260266-1c1ef2d93688"),
  7:  unsplash("photo-1441986300917-64674bd600d8"),
  8:  unsplash("photo-1497366216548-37526070297c"),
  9:  unsplash("photo-1500382017468-9049fed747ef"),
  10: unsplash("photo-1570129477492-45c003edd2be"),
  11: unsplash("photo-1545324418-cc1a3fa10c00"),
  12: unsplash("photo-1586023492125-27b2c045efd7")
};
properties.forEach(p => p.img = photos[p.id]);

// Photo with an emoji fallback: if the photo fails to load, the emoji stays visible
function photoHtml(p) {
  return `${p.emoji}<img src="${p.img}" alt="${p.title}" loading="lazy" onerror="this.remove()">`;
}

const typeNames = { apartment: "Apartment", house: "House", commercial: "Commercial", land: "Land" };

// ===== State =====
let favorites = loadFavorites();   // array of ids
let selectedId = null;             // property open in the modal

// ===== Elements =====
const listEl      = document.getElementById("properties");
const countEl     = document.getElementById("resultCount");
const favCountEl  = document.getElementById("favCount");
const favItemsEl  = document.getElementById("favItems");

const toast       = new bootstrap.Toast(document.getElementById("toast"), { delay: 2500 });
const detailModal = new bootstrap.Modal(document.getElementById("detailModal"));
const viewModal   = new bootstrap.Modal(document.getElementById("viewModal"));

// ===== Helpers =====
function formatPrice(p) {
  const value = "$" + p.price.toLocaleString("en-US");
  return p.deal === "rent" ? value + " / month" : value;
}

function formatArea(p) {
  return `${p.area} m²`;
}

function showToast(text, type = "success") {
  const el = document.getElementById("toast");
  el.className = `toast align-items-center text-bg-${type} border-0`;
  document.getElementById("toastText").textContent = text;
  toast.show();
}

function saveFavorites() {
  try { localStorage.setItem("favorites", JSON.stringify(favorites)); } catch (e) {}
}

function loadFavorites() {
  try { return JSON.parse(localStorage.getItem("favorites")) || []; } catch (e) { return []; }
}

function featuresHtml(p) {
  const rooms = p.type === "land" ? "" : `<span><i class="bi bi-door-open"></i> ${p.rooms} ${p.rooms === 1 ? "room" : "rooms"}</span>`;
  return `${rooms}<span><i class="bi bi-arrows-angle-expand"></i> ${formatArea(p)}</span><span><i class="bi bi-building"></i> ${p.floor}</span>`;
}

// ===== Filtering and rendering cards =====
function getFiltered() {
  const deal   = document.getElementById("dealFilter").value;
  const type   = document.getElementById("typeFilter").value;
  const rooms  = document.getElementById("roomsFilter").value;
  const search = document.getElementById("search").value.trim().toLowerCase();
  const sort   = document.getElementById("sortSelect").value;

  let list = properties.filter(p =>
    (deal === "all" || p.deal === deal) &&
    (type === "all" || p.type === type) &&
    (rooms === "all" || (rooms === "4" ? p.rooms >= 4 : p.rooms == rooms)) &&
    (p.title.toLowerCase().includes(search) || p.district.toLowerCase().includes(search))
  );

  if (sort === "priceAsc")  list.sort((a, b) => a.price - b.price);
  if (sort === "priceDesc") list.sort((a, b) => b.price - a.price);
  if (sort === "areaDesc")  list.sort((a, b) => b.area - a.area);
  return list;
}

function renderProperties() {
  const list = getFiltered();
  countEl.textContent = `Properties found: ${list.length}`;

  if (list.length === 0) {
    listEl.innerHTML = `<p class="text-center text-muted">Nothing matches your search 😔</p>`;
    return;
  }

  listEl.innerHTML = list.map(p => {
    const isFav = favorites.includes(p.id);
    const dealBadge = p.deal === "sale"
      ? `<span class="badge bg-primary">For Sale</span>`
      : `<span class="badge bg-success">For Rent</span>`;
    return `
      <div class="col-sm-6 col-lg-4">
        <div class="card property-card h-100 shadow-sm">
          <div class="property-img">
            ${dealBadge}
            <button class="fav-btn" onclick="toggleFavorite(${p.id})" title="Add to favorites">
              <i class="bi ${isFav ? "bi-heart-fill" : "bi-heart"}"></i>
            </button>
            ${photoHtml(p)}
          </div>
          <div class="card-body d-flex flex-column">
            <small class="text-muted"><i class="bi bi-geo-alt"></i> ${p.district}, Tashkent · ${typeNames[p.type]}</small>
            <h5 class="card-title mt-1">${p.title}</h5>
            <div class="features mb-2">${featuresHtml(p)}</div>
            <div class="mt-auto d-flex justify-content-between align-items-center">
              <span class="price">${formatPrice(p)}</span>
              <button class="btn btn-outline-primary btn-sm" onclick="openDetail(${p.id})">Details</button>
            </div>
          </div>
        </div>
      </div>`;
  }).join("");
}

// ===== Favorites =====
function toggleFavorite(id) {
  const p = properties.find(p => p.id === id);
  if (favorites.includes(id)) {
    favorites = favorites.filter(f => f !== id);
    showToast(`"${p.title}" removed from favorites`, "secondary");
  } else {
    favorites.push(id);
    showToast(`"${p.title}" added to favorites`);
  }
  saveFavorites();
  renderProperties();
  renderFavorites();
}

function renderFavorites() {
  favCountEl.textContent = favorites.length;

  if (favorites.length === 0) {
    favItemsEl.innerHTML = `
      <div class="empty-box">
        <i class="bi bi-heart"></i>
        <p class="mt-2">You haven't added anything yet</p>
      </div>`;
    return;
  }

  favItemsEl.innerHTML = favorites.map(id => {
    const p = properties.find(p => p.id === id);
    return `
      <div class="fav-item">
        <img src="${p.img}" class="fav-thumb" alt="" onerror="this.outerHTML='<span class=&quot;fav-item-emoji&quot;>${p.emoji}</span>'">
        <div class="flex-grow-1">
          <a href="#" class="fw-semibold text-decoration-none" onclick="openDetail(${p.id}); return false;">${p.title}</a><br>
          <small class="text-muted">${p.district} · ${formatPrice(p)}</small>
        </div>
        <button class="btn btn-link text-danger p-0" onclick="toggleFavorite(${p.id})">
          <i class="bi bi-trash"></i>
        </button>
      </div>`;
  }).join("");
}

// ===== Property details =====
function openDetail(id) {
  const p = properties.find(p => p.id === id);
  selectedId = id;

  const favPanel = bootstrap.Offcanvas.getInstance(document.getElementById("favorites"));
  if (favPanel) favPanel.hide();

  document.getElementById("detailTitle").textContent = p.title;
  document.getElementById("detailBody").innerHTML = `
    <div class="row">
      <div class="col-md-5">
        <div class="property-img detail-img">${photoHtml(p)}</div>
      </div>
      <div class="col-md-7 mt-3 mt-md-0">
        <p class="price fs-4 mb-2">${formatPrice(p)}</p>
        <ul class="list-unstyled mb-3">
          <li><i class="bi bi-geo-alt text-primary"></i> ${p.district}, Tashkent</li>
          <li><i class="bi bi-house text-primary"></i> ${typeNames[p.type]} · ${p.deal === "sale" ? "For Sale" : "For Rent"}</li>
          ${p.type !== "land" ? `<li><i class="bi bi-door-open text-primary"></i> Rooms: ${p.rooms}</li>` : ""}
          <li><i class="bi bi-arrows-angle-expand text-primary"></i> Area: ${formatArea(p)}</li>
          <li><i class="bi bi-building text-primary"></i> Floor: ${p.floor}</li>
        </ul>
        <p>${p.desc}</p>
        <p class="small text-muted mb-0">Call: <a href="tel:+998934238833">+998 93 423 88 33</a> · Instagram: <a href="https://instagram.com/j.usnaddinov" target="_blank">@j.usnaddinov</a></p>
      </div>
    </div>`;
  detailModal.show();
}

document.getElementById("detailRequestBtn").addEventListener("click", () => {
  const p = properties.find(p => p.id === selectedId);
  document.getElementById("viewProperty").textContent = `${p.title} (${p.district})`;
  detailModal.hide();
  viewModal.show();
});

// ===== Forms =====
function handleForm(formId, onSuccess) {
  document.getElementById(formId).addEventListener("submit", e => {
    e.preventDefault();
    const form = e.target;
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }
    onSuccess(form);
    form.reset();
    form.classList.remove("was-validated");
  });
}

// Book a viewing
handleForm("viewForm", () => {
  const request = {
    property: selectedId,
    name: document.getElementById("vName").value,
    phone: document.getElementById("vPhone").value,
    date: document.getElementById("vDate").value
  };
  console.log("Viewing request:", request); // send to a server or a Telegram bot here
  viewModal.hide();
  showToast(`Thank you, ${request.name}! We'll contact you to confirm the viewing.`);
});

// Contact form
handleForm("contactForm", () => {
  const request = {
    name: document.getElementById("cName").value,
    phone: document.getElementById("cPhone").value,
    message: document.getElementById("cMessage").value
  };
  console.log("Contact request:", request);
  showToast(`Thank you, ${request.name}! Your request has been sent. We'll call you soon.`);
});

// ===== Filter handlers =====
["dealFilter", "typeFilter", "roomsFilter", "sortSelect"].forEach(id =>
  document.getElementById(id).addEventListener("change", renderProperties)
);
document.getElementById("search").addEventListener("input", renderProperties);

// No past dates for viewings
document.getElementById("vDate").min = new Date().toISOString().split("T")[0];

// ===== Start =====
document.getElementById("year").textContent = new Date().getFullYear();
renderProperties();
renderFavorites();
