(() => {
  const navLinks = document.querySelectorAll(".nav-link");
  const mobileToggle = document.querySelector(".mobile-menu-toggle");
  const mainNav = document.getElementById("main-nav");
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("category-search");
  const collectionCards = document.querySelectorAll(".collection-card");
  const productCards = document.querySelectorAll(".product-card");
  const activeFilterBar = document.getElementById("active-filter-bar");
  const activeFilterLabel = document.getElementById("active-filter-label");
  const resetFilterBtn = document.getElementById("reset-filter-btn");
  const emptyState = document.getElementById("empty-state");
  const heroBuyBtn = document.getElementById("hero-buy-btn");
  const heroRentBtn = document.getElementById("hero-rent-btn");
  const openLoginBtn = document.getElementById("open-login-btn");
  const openPremiumBtn = document.getElementById("open-premium-btn");
  const footerNavLinks = document.querySelectorAll("[data-footer-nav]");

  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalContent = document.getElementById("modal-content");
  const modalClose = document.getElementById("modal-close");

  const state = {
    category: null,
    mode: null,
    query: ""
  };

  const categoryLabels = {
    mariage: "Mariage",
    bapteme: "Baptème",
    soiree: "Soirée",
    accessoire: "Accessoire"
  };

  function normalizeText(value) {
    return (value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function setActiveNav(key) {
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.nav === key);
    });
  }

  function applyFilters() {
    let visibleCount = 0;
    const normalizedQuery = normalizeText(state.query.trim());

    productCards.forEach((card) => {
      const cardCategory = card.dataset.category || "";
      const cardModes = (card.dataset.mode || "").split(" ");
      const searchable = normalizeText(
        `${card.dataset.title || ""} ${categoryLabels[cardCategory] || ""} ${card.textContent || ""}`
      );

      const matchesCategory = !state.category || cardCategory === state.category;
      const matchesMode = !state.mode || cardModes.includes(state.mode);
      const matchesQuery = !normalizedQuery || searchable.includes(normalizedQuery);

      const isVisible = matchesCategory && matchesMode && matchesQuery;
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    collectionCards.forEach((card) => {
      const selected = state.category === card.dataset.category;
      card.classList.toggle("is-selected", selected);
      card.setAttribute("aria-pressed", String(selected));
    });

    const parts = [];
    if (state.mode === "acheter") parts.push("Mode : Acheter");
    if (state.mode === "louer") parts.push("Mode : Louer");
    if (state.category) parts.push(`Collection : ${categoryLabels[state.category]}`);
    if (state.query.trim()) parts.push(`Recherche : « ${state.query.trim()} »`);

    if (parts.length > 0) {
      activeFilterLabel.textContent = `${parts.join(" · ")} (${visibleCount} résultat${visibleCount > 1 ? "s" : ""})`;
      activeFilterBar.hidden = false;
    } else {
      activeFilterBar.hidden = true;
    }

    emptyState.hidden = visibleCount > 0;
  }

  function resetFilters() {
    state.category = null;
    state.mode = null;
    state.query = "";
    searchInput.value = "";
    setActiveNav("accueil");
    applyFilters();
  }

  function scrollToSection(id) {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // Mobile Menu Toggle
  if (mobileToggle && mainNav) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("is-open");
      mobileToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Navigation Handlers
  function handleNavigation(key, event) {
    if (event) event.preventDefault();
    if (mainNav) {
      mainNav.classList.remove("is-open");
      mobileToggle?.setAttribute("aria-expanded", "false");
    }

    if (key === "accueil") {
      resetFilters();
      scrollToSection("hero");
      return;
    }

    if (key === "acheter") {
      state.mode = "acheter";
      state.category = null;
      setActiveNav("acheter");
      applyFilters();
      scrollToSection("catalogue");
      return;
    }

    if (key === "louer") {
      state.mode = "louer";
      state.category = null;
      setActiveNav("louer");
      applyFilters();
      scrollToSection("catalogue");
      return;
    }

    if (key === "accessoires") {
      state.mode = null;
      state.category = "accessoire";
      setActiveNav("accessoires");
      applyFilters();
      scrollToSection("catalogue");
      return;
    }

    if (key === "publier") {
      setActiveNav("publier");
      openPublishModal();
    }
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => handleNavigation(link.dataset.nav, event));
  });

  footerNavLinks.forEach((link) => {
    link.addEventListener("click", (event) => handleNavigation(link.dataset.footerNav, event));
  });

  heroBuyBtn?.addEventListener("click", (event) => handleNavigation("acheter", event));
  heroRentBtn?.addEventListener("click", (event) => handleNavigation("louer", event));

  // Search Input Filtering
  searchForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    state.query = searchInput.value;
    applyFilters();
    scrollToSection("catalogue");
  });

  searchInput?.addEventListener("input", () => {
    state.query = searchInput.value;
    applyFilters();
  });

  // Collection Cards Filtering
  collectionCards.forEach((card) => {
    const toggleCategory = () => {
      const cat = card.dataset.category;
      state.category = state.category === cat ? null : cat;
      state.mode = null;
      setActiveNav(state.category === "accessoire" ? "accessoires" : "accueil");
      applyFilters();
      if (state.category) {
        scrollToSection("catalogue");
      }
    };

    card.addEventListener("click", toggleCategory);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleCategory();
      }
    });
  });

  resetFilterBtn?.addEventListener("click", resetFilters);

  // Modal Utilities
  function openModal(html) {
    modalContent.innerHTML = html;
    modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose.focus();
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    document.body.style.overflow = "";
  }

  modalClose?.addEventListener("click", closeModal);
  modalBackdrop?.addEventListener("click", (event) => {
    if (event.target === modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modalBackdrop.hidden) closeModal();
  });

  function openLoginModal() {
    openModal(`
      <h2 class="modal-title" id="modal-title">Se connecter</h2>
      <p class="modal-text">Accédez à votre espace Sénégal Vide Dressing pour gérer vos annonces, achats et locations.</p>
      <form class="modal-form" id="login-modal-form">
        <div class="modal-field">
          <label for="login-email">Email ou numéro de téléphone</label>
          <input id="login-email" type="text" required placeholder="ex. aminata@example.com ou +221 77..." />
        </div>
        <div class="modal-field">
          <label for="login-password">Mot de passe</label>
          <input id="login-password" type="password" required placeholder="••••••••" />
        </div>
        <button type="submit" class="modal-submit">Connexion</button>
      </form>
    `);

    document.getElementById("login-modal-form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      modalContent.innerHTML = `
        <h2 class="modal-title" id="modal-title">Bienvenue !</h2>
        <div class="modal-success">Connexion réussie. Vous pouvez maintenant publier ou réserver vos tenues de cérémonie.</div>
      `;
    });
  }

  function openPremiumModal() {
    openModal(`
      <h2 class="modal-title" id="modal-title">★ Offre Vendeuses Premium</h2>
      <p class="modal-text">
        Mettez votre annonce en tête des résultats pendant <strong>7 jours</strong> pour seulement <strong>1 000 FCFA</strong> (Wave / Orange Money).
      </p>
      <form class="modal-form" id="premium-modal-form">
        <div class="modal-field">
          <label for="premium-phone">Numéro Wave / Orange Money</label>
          <input id="premium-phone" type="tel" required placeholder="+221 77 000 00 00" />
        </div>
        <button type="submit" class="modal-submit">Activer Premium · 1 000 FCFA</button>
      </form>
    `);

    document.getElementById("premium-modal-form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      modalContent.innerHTML = `
        <h2 class="modal-title" id="modal-title">Demande enregistrée</h2>
        <div class="modal-success">Votre demande de boost Premium (7 jours · 1 000 FCFA) a été prise en compte. Vous recevrez la confirmation par SMS.</div>
      `;
    });
  }

  function openPublishModal() {
    openModal(`
      <h2 class="modal-title" id="modal-title">Publier une annonce</h2>
      <p class="modal-text">Vendez ou louez votre tenue ou accessoire de cérémonie en quelques instants.</p>
      <form class="modal-form" id="publish-modal-form">
        <div class="modal-field">
          <label for="pub-title">Titre de la tenue</label>
          <input id="pub-title" type="text" required placeholder="ex. Robe de baptême en dentelle" />
        </div>
        <div class="modal-field">
          <label for="pub-category">Catégorie</label>
          <select id="pub-category">
            <option value="mariage">Mariage</option>
            <option value="bapteme">Baptème</option>
            <option value="soiree">Soirée</option>
            <option value="accessoire">Accessoire</option>
          </select>
        </div>
        <div class="modal-field">
          <label for="pub-price">Prix (FCFA)</label>
          <input id="pub-price" type="number" min="1000" step="500" required placeholder="80000" />
        </div>
        <button type="submit" class="modal-submit">Publier l'annonce</button>
      </form>
    `);

    document.getElementById("publish-modal-form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      modalContent.innerHTML = `
        <h2 class="modal-title" id="modal-title">Annonce soumise</h2>
        <div class="modal-success">Merci ! Votre annonce sera publiée sur Sénégal Vide Dressing après validation.</div>
      `;
    });
  }

  openLoginBtn?.addEventListener("click", openLoginModal);
  openPremiumBtn?.addEventListener("click", openPremiumModal);

  // Product Card Quick-View
  productCards.forEach((card) => {
    card.addEventListener("click", () => {
      const img = card.querySelector("img");
      const title = card.dataset.title || "Tenue de cérémonie";
      const price = card.dataset.price || "80000FR";
      const size = card.dataset.size || "L";
      const desc = card.querySelector(".product-desc")?.textContent || "";

      openModal(`
        <h2 class="modal-title" id="modal-title">${title}</h2>
        <div class="modal-product-preview">
          <img src="${img?.getAttribute("src") || ""}" alt="${title}" />
          <div>
            <p class="modal-text">${desc}</p>
            <p class="modal-text"><strong>Taille :</strong> ${size}<br /><strong>Prix :</strong> ${price}</p>
            <div class="modal-product-actions">
              <button type="button" class="modal-submit" id="quick-buy-btn">Acheter</button>
              <button type="button" class="modal-secondary-btn" id="quick-rent-btn">Louer</button>
            </div>
          </div>
        </div>
      `);

      const confirmAction = (actionLabel) => {
        modalContent.innerHTML = `
          <h2 class="modal-title" id="modal-title">${actionLabel} — ${title}</h2>
          <div class="modal-success">Demande envoyée pour « ${title} » (${price}). La vendeuse vous contactera très rapidement au +221 77 609 21 43.</div>
        `;
      };

      document.getElementById("quick-buy-btn")?.addEventListener("click", () => confirmAction("Achat"));
      document.getElementById("quick-rent-btn")?.addEventListener("click", () => confirmAction("Location"));
    });
  });
})();
