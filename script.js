const menuItems = [
  {name:"Attiéké Poisson", price:7000, emoji:"🐟"},
  {name:"Poulet Braisé", price:8000, emoji:"🍗"},
  {name:"Riz Sauce", price:8000, emoji:"🍛"},
  {name:"Burger Royal", price:10000, emoji:"🍔"},
  {name:"Pizza Royale", price:12000, emoji:"🍕"},
  {name:"Jus Naturel", price:2000, emoji:"🥤"}
];

const STORAGE_KEY = "wendk_smart_orders";
const WHATSAPP = "22607309472";

let cart = {};

const money = n => n.toLocaleString("fr-FR") + " FCFA";

function getOrders() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

function renderMenu() {
  const menu = document.getElementById("menu");

  menu.innerHTML = menuItems.map((item, i) => `
    <div class="food">
      <div style="font-size:35px">${item.emoji}</div>
      <h3>${item.name}</h3>
      <strong>${money(item.price)}</strong>
      <p>Quantité :</p>
      <input type="number" min="0" max="50"
        value="0" data-index="${i}" class="quantity">
    </div>
  `).join("");

  menu.querySelectorAll(".quantity").forEach(input => {
    input.addEventListener("input", () => {
      const i = Number(input.dataset.index);
      cart[i] = Math.max(0, Math.min(50, Number(input.value) || 0));
      updateTotal();
    });
  });
}

function getTotal() {
  return menuItems.reduce((sum, item, i) =>
    sum + item.price * (cart[i] || 0), 0);
}

function updateTotal() {
  document.getElementById("total").textContent =
    money(getTotal());
}

document.getElementById("orderForm").addEventListener("submit", e => {
  e.preventDefault();

  const selected = menuItems
    .map((item, i) => ({
      name: item.name,
      price: item.price,
      quantity: cart[i] || 0
    }))
    .filter(item => item.quantity > 0);

  if (!selected.length) {
    alert("Veuillez choisir au moins un plat.");
    return;
  }

  const order = {
    id: Date.now(),
    customer: document.getElementById("customer").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    address: document.getElementById("address").value.trim(),
    mode: document.getElementById("mode").value,
    notes: document.getElementById("notes").value.trim(),
    items: selected,
    total: getTotal(),
    status: "En attente",
    date: new Date().toLocaleString("fr-FR")
  };

  if (!order.customer || !order.phone || !order.address) {
    alert("Veuillez remplir toutes les informations.");
    return;
  }

  const orders = getOrders();
  orders.unshift(order);
  saveOrders(orders);

  const details = selected.map(item =>
    `${item.name} x ${item.quantity} = ${money(item.price * item.quantity)}`
  ).join("\n");

  const message =
`Bonjour DÉLICES ROYAL !
Nouvelle commande :

Client : ${order.customer}
Téléphone : ${order.phone}
Adresse : ${order.address}
Mode : ${order.mode}

${details}

TOTAL : ${money(order.total)}

Instructions : ${order.notes || "Aucune"}

Commande enregistrée via WENDK SMART FORM.`;

  window.open(
    `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`,
    "_blank"
  );

  alert("Commande enregistrée ! Finalisez l'envoi dans WhatsApp.");
  e.target.reset();
  cart = {};
  renderMenu();
  updateTotal();
});

document.getElementById("login").addEventListener("click", () => {
  const password = document.getElementById("password").value;

  if (password === "1234") {
    document.getElementById("dashboard").hidden = false;
    document.getElementById("password").value = "";
    document.getElementById("login").hidden = true;
    renderOrders();
  } else {
    alert("Code incorrect.");
  }
});

function renderOrders() {
  const orders = getOrders();

  document.getElementById("count").textContent = orders.length;

  const sales = orders.reduce((sum, o) => sum + o.total, 0);
  document.getElementById("sales").textContent =
    money(sales);

  const container = document.getElementById("orders");
  container.innerHTML = "";

  if (!orders.length) {
    container.textContent = "Aucune commande enregistrée sur cet appareil.";
    return;
  }

  orders.forEach(order => {
    const card = document.createElement("div");
    card.className = "order";

    const title = document.createElement("h3");
    title.textContent = order.customer;

    const info = document.createElement("p");
    info.textContent =
      `${order.phone} • ${order.date} • ${money(order.total)}`;

    const status = document.createElement("p");
    status.textContent = "Statut : " + order.status;

    const items = document.createElement("p");
    items.textContent = order.items.map(
      item => `${item.name} x ${item.quantity}`
    ).join(", ");

    card.append(title, info, items, status);

    ["En préparation", "Livrée", "Annulée"].forEach(state => {
      const btn = document.createElement("button");
      btn.textContent = state;

      btn.addEventListener("click", () => {
        const all = getOrders();
        const found = all.find(o => o.id === order.id);

        if (found) {
          found.status = state;
          saveOrders(all);
          renderOrders();
        }
      });

      card.appendChild(btn);
    });

    container.appendChild(card);
  });
}

document.getElementById("logout").addEventListener("click", () => {
  document.getElementById("dashboard").hidden = true;
  document.getElementById("login").hidden = false;
});

renderMenu();
updateTotal();

// QR Code de la page publiée
if (location.protocol.startsWith("http")) {
  new QRCode(document.getElementById("qrcode"), {
    text: location.href.split("#")[0],
    width: 180,
    height: 180
  });
} else {
  document.getElementById("qrcode").textContent =
    "Le QR Code sera disponible après publication du site.";
                       }
                       
