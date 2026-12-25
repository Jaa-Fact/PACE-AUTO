import {
  getCurrentUser,
  toggleFavourite,
  addProductToCart as saveProductToCart,
  removeProductFromCart,
} from "./user.js";

const DATA_URL = "../assets/data/cars.json";
const PRODUCTS_DATA_URL = "../assets/data/products.json";

const PAGE_SIZE = 12;
const PRODUCTS_PAGE_SIZE = 12;

let carsData = [];
let productsData = [];
let activePagination = null;

// DATA

async function loadCars() {
  if (carsData.length > 0) {
    return carsData;
  }

  const response = await fetch(DATA_URL);

  if (!response.ok) {
    throw new Error("Unable to load car data.");
  }

  const data = await response.json();

  carsData = data.carsList || data.carList || [];

  return carsData;
}

async function loadProducts() {
  if (productsData.length > 0) {
    return productsData;
  }

  const response = await fetch(PRODUCTS_DATA_URL);

  if (!response.ok) {
    throw new Error("Unable to load product data.");
  }

  const data = await response.json();

  productsData = data.productList || [];

  return productsData;
}

// COMMON FUNCTIONS

function escapeHTML(value) {
  return String(value || "").replace(/[&<>"']/g, function (char) {
    const characters = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return characters[char];
  });
}

function formatProductPrice(value) {
  const price = Number(value);

  if (isNaN(price)) {
    return escapeHTML(value);
  }

  return price.toLocaleString("vi-VN");
}

// RENDER CARS CARD

function createCarCard(car) {
  const currentUser = getCurrentUser();

  const isFavourite =
    currentUser &&
    Array.isArray(currentUser.favouriteList) &&
    currentUser.favouriteList.some(function (id) {
      return String(id) === String(car.id);
    });

  return `
    <article class="collection-card">
      <a href="./detail.html?id=${encodeURIComponent(car.id)}" class="collection-link">
        <img
          src="${escapeHTML(car.heroImage)}"
          alt="${escapeHTML(car.brand)} ${escapeHTML(car.model)}"
        />

        <div class="collection-content">
          <p class="collection-brand">${escapeHTML(car.brand).toUpperCase()}</p>
          <h3>${escapeHTML(car.model)}</h3>
          <p class="collection-meta">
            ${escapeHTML(car.year || "")} | ${escapeHTML(car.country || "")}
          </p>
        </div>
      </a>

      <button
        type="button"
        class="favourite-btn ${isFavourite ? "active" : ""}"
        data-car-id="${escapeHTML(car.id)}"
        aria-label="Add to favourites"
        aria-pressed="${isFavourite ? "true" : "false"}"
        onclick="toggleCarFavourite(${Number(car.id)})"
      >
        ${isFavourite ? "♥" : "♡"}
      </button>
    </article>
  `;
}

// PAGINATION

function getCurrentPage(defaultPage, totalPages) {
  const params = new URLSearchParams(window.location.search);
  const urlPage = Number(params.get("page"));

  let page = urlPage || defaultPage;

  if (!Number.isInteger(page) || page < 1) {
    page = 1;
  }

  if (page > totalPages) {
    page = totalPages || 1;
  }

  return page;
}

function changePage(page) {
  if (!activePagination) {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  params.set("page", page);

  const url =
    window.location.pathname + "?" + params.toString() + window.location.hash;

  window.history.pushState({}, "", url);

  activePagination.renderFunction(
    activePagination.containerId,
    page,
    activePagination.limit,
  );

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

function handlePageChange() {
  if (!activePagination) {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const page = Number(params.get("page")) || 1;

  activePagination.renderFunction(
    activePagination.containerId,
    page,
    activePagination.limit,
  );
}

function createPagination(totalPages, currentPage) {
  let html = '<div class="pagination">';

  for (let i = 1; i <= totalPages; i++) {
    const active = i === currentPage ? "active" : "";

    html += `
      <button
        type="button"
        class="${active}"
        onclick="window.changePage(${i})"
      >
        ${i}
      </button>
    `;
  }

  html += "</div>";

  return html;
}

async function renderCars(containerId, page = 1, limit = null) {
  const container = document.getElementById(containerId);

  if (!container) {
    return;
  }

  activePagination = {
    containerId,
    limit,
    renderFunction: renderCars,
  };

  try {
    await loadCars();

    const pageSize = limit && limit > 0 ? limit : PAGE_SIZE;
    const totalPages = Math.ceil(carsData.length / pageSize);

    page = getCurrentPage(page, totalPages);

    const start = (page - 1) * pageSize;
    const currentCars = carsData.slice(start, start + pageSize);

    let html = "";

    currentCars.forEach(function (car) {
      html += createCarCard(car);
    });

    container.innerHTML = html;

    const pagination = document.getElementById("pagination");

    if (pagination) {
      pagination.innerHTML = createPagination(totalPages, page);
    }
  } catch (error) {
    console.error(error);
    container.innerHTML = "<p>Unable to load cars.</p>";
  }
}

// RENDER DETAIL PAGE

function createFeatureSection(image, title, paragraph1, paragraph2) {
  if (!image && !title && !paragraph1 && !paragraph2) {
    return "";
  }

  return `
    <section class="feature-section">
      <div class="feature-image">
        <img src="${escapeHTML(image)}" alt="${escapeHTML(title)}">
      </div>

      <div class="feature-content">
        <h2>${escapeHTML(title)}</h2>
        <p>${escapeHTML(paragraph1)}</p>
        <p>${escapeHTML(paragraph2)}</p>
      </div>
    </section>
  `;
}

function createSpecs(car) {
  const specs = [
    ["BRAND", car.make || car.brand],
    ["MODEL", car.specificationModel || car.model],
    ["COUNTRY", car.country],
    ["ENGINE", car.specificationEngine || car.engine],
    ["MAX POWER", car.specificationMaxPower || car.maxPower],
    ["MAX TORQUE", car.specificationMaxTorque || car.maxTorque],
    ["TRANSMISSION", car.transmission],
    ["DRIVETRAIN", car.drivetrain],
    ["SEATING", car.seating],
    ["BODY TYPE", car.bodyType],
    ["FUEL", car.fuel],
  ];

  let html = "";

  for (let i = 0; i < specs.length; i++) {
    const label = specs[i][0];
    const value = specs[i][1];

    if (value) {
      html += `
        <div class="spec-item">
          <span>${escapeHTML(label)}</span>
          <strong>${escapeHTML(value)}</strong>
        </div>
      `;
    }
  }

  return html;
}

function createGallery(car) {
  const images = [];

  if (car.gallery1) images.push(car.gallery1);
  if (car.gallery2) images.push(car.gallery2);
  if (car.gallery3) images.push(car.gallery3);

  if (images.length === 0) {
    return "";
  }

  let html = `
    <section class="gallery-section">
      <h2>DESIGN GALLERY</h2>

      <div class="gallery-grid gallery-count-${images.length}">
  `;

  for (let i = 0; i < images.length; i++) {
    let className = "";

    if (i === 0) {
      className = "gallery-main";
    }

    html += `
      <div class="${className}">
        <img src="${escapeHTML(images[i])}" alt="${escapeHTML(car.model)}">
      </div>
    `;
  }

  html += `
      </div>
    </section>
  `;

  return html;
}

async function renderCarDetail() {
  const content = document.querySelector(".content");

  if (!content) {
    return;
  }

  try {
    const cars = await loadCars();
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    const car = cars.find(function (item) {
      return String(item.id) === id;
    });

    if (!car) {
      content.innerHTML = '<p class="no-results">Car not found.</p>';
      return;
    }

    const relatedModels = [
      car.relatedModel1,
      car.relatedModel2,
      car.relatedModel3,
    ];

    const relatedCars = [];

    for (let i = 0; i < relatedModels.length; i++) {
      const model = relatedModels[i];

      if (!model) {
        continue;
      }

      const relatedCar = cars.find(function (item) {
        return String(item.id) === String(model) || item.model === model;
      });

      if (relatedCar) {
        relatedCars.push(relatedCar);
      }
    }

    const breadcrumb = document.getElementById("breadcrumb-model");

    if (breadcrumb) {
      breadcrumb.textContent = car.model;
    }

    let relatedHTML = "";

    if (relatedCars.length > 0) {
      relatedHTML = `
        <section class="related-section">
          <h2>MORE FROM THE COLLECTION</h2>

          <div class="related-grid">
            ${relatedCars.map(createCarCard).join("")}
          </div>
        </section>
      `;
    }

    content.innerHTML = `
      <section class="hero">
        <div class="hero-image">
          <img
            src="${escapeHTML(car.heroImage)}"
            alt="${escapeHTML(car.brand)} ${escapeHTML(car.model)}"
          />
        </div>

        <div class="hero-content">
          <p>${escapeHTML(car.brand).toUpperCase()}</p>
          <h1>${escapeHTML(car.model)}</h1>

          <h2>
            ${escapeHTML(car.price || "Contact for price")} ||
            ${escapeHTML(car.year || "")} First Produced
          </h2>
        </div>
      </section>

      <section class="performance-section" id="performance">
        <h2>PERFORMANCE</h2>

        <div class="performance-grid">
          <div class="performance-item">
            <span>MAX POWER</span>
            <h3>${escapeHTML(car.performancePower || car.maxPower || "N/A")}</h3>
          </div>

          <div class="performance-item">
            <span>MAX TORQUE</span>
            <h3>${escapeHTML(car.performanceTorque || car.maxTorque || "N/A")}</h3>
          </div>

          <div class="performance-item">
            <span>TOP SPEED</span>
            <h3>${escapeHTML(car.performanceTopSpeed || car.topSpeed || "N/A")}</h3>
          </div>

          <div class="performance-item">
            <span>ENGINE</span>
            <h3>${escapeHTML(car.performanceEngine || car.engine || "N/A")}</h3>
          </div>
        </div>
      </section>

      <section class="overview-section">
        <div class="overview-content">
          <h2>${escapeHTML(car.overviewTitle || "OVERVIEW")}</h2>
          <p>${escapeHTML(car.overviewParagraph1)}</p>
          <p>${escapeHTML(car.overviewParagraph2)}</p>
        </div>
      </section>

      ${createFeatureSection(
        car.engineImage,
        car.engineTitle,
        car.engineParagraph1,
        car.engineParagraph2,
      )}

      <section class="specifications-section" id="vehicle-specifications">
        <h2>TECHNICAL SPECIFICATIONS</h2>

        <div class="specs-grid">
          ${createSpecs(car)}
        </div>
      </section>

      ${createFeatureSection(
        car.aeroImage,
        car.aeroTitle,
        car.aeroParagraph1,
        car.aeroParagraph2,
      )}

      ${createGallery(car)}

      ${relatedHTML}
    `;
  } catch (error) {
    console.error(error);
    content.innerHTML = "<p>Unable to load car details.</p>";
  }
}

// RENDER PRODUCTS

function createProductCard(product) {
  const productURL = `./product.html?id=${encodeURIComponent(product.id)}`;
  const price = formatProductPrice(product.price);
  const oldPrice = product.oldPrice ? formatProductPrice(product.oldPrice) : "";

  return `
    <article class="product-card">
      <a href="${productURL}" class="product-image-link">
        <img
          src="${escapeHTML(product.image)}"
          alt="${escapeHTML(product.name)}"
          loading="lazy"
        />
      </a>

      <div class="product-content">
        <p class="product-brand">
          ${escapeHTML(product.brand).toUpperCase()}
        </p>

        <a href="${productURL}" class="product-name">
          ${escapeHTML(product.name)}
        </a>

        <div class="product-price">
          <span>${price} VND</span>
          ${oldPrice ? `<del>${oldPrice} VND</del>` : ""}
        </div>

        <div class="product-actions">
          <a href="${productURL}" class="buy-now-btn">
            BUY NOW
          </a>

          <button
            type="button"
            class="add-cart-btn"
            onclick="addProductToCart(${Number(product.id)})"
          >
            ADD TO CART
          </button>
        </div>
      </div>
    </article>
  `;
}

// ADD PRODUCT TO CART

function addProductToCart(productId) {
  if (!productId) {
    return;
  }

  const currentUser = getCurrentUser();

  if (!currentUser) {
    alert("Please sign in to add products to your cart.");
    window.location.href = "./signin.html";
    return;
  }

  try {
    saveProductToCart(productId);
    alert("Product added to cart.");
  } catch (error) {
    console.error(error);
    alert("Unable to add product to cart.");
  }
}

// BUY PRODUCT NOW

function buyProductNow(productId) {
  if (!productId) {
    return;
  }

  const currentUser = getCurrentUser();

  if (!currentUser) {
    alert("Please sign in to buy products.");
    window.location.href = "./signin.html";
    return;
  }

  try {
    saveProductToCart(productId);
    window.location.href = "./profile.html#cart-list";
  } catch (error) {
    console.error(error);
    alert("Unable to process your request.");
  }
}

// TOGGLE PRODUCT CART

function toggleProductCart(productId) {
  if (!productId) {
    return;
  }

  const currentUser = getCurrentUser();

  if (!currentUser) {
    alert("Please sign in to manage your cart.");
    window.location.href = "./signin.html";
    return;
  }

  const isInCart =
    Array.isArray(currentUser.cartList) &&
    currentUser.cartList.some(function (id) {
      return Number(id) === Number(productId);
    });

  try {
    const button = document.getElementById("product-cart-btn");

    if (isInCart) {
      removeProductFromCart(productId);

      if (button) {
        button.textContent = "ADD TO CART";
      }
    } else {
      saveProductToCart(productId);

      if (button) {
        button.textContent = "REMOVE FROM CART";
      }
    }
  } catch (error) {
    console.error(error);
    alert("Unable to update your cart.");
  }
}

// TOGGLE CAR FAVOURITE

function toggleCarFavourite(carId) {
  if (!carId) {
    return;
  }

  const currentUser = getCurrentUser();

  if (!currentUser) {
    alert("Please sign in to add cars to your favourites.");
    window.location.href = "./signin.html";
    return;
  }

  toggleFavourite(carId);

  const updatedUser = getCurrentUser();

  const isFavourite =
    updatedUser &&
    Array.isArray(updatedUser.favouriteList) &&
    updatedUser.favouriteList.some(function (id) {
      return String(id) === String(carId);
    });

  const buttons = document.querySelectorAll(".favourite-btn");

  buttons.forEach(function (button) {
    if (String(button.dataset.carId) === String(carId)) {
      button.classList.toggle("active", isFavourite);
      button.setAttribute("aria-pressed", isFavourite ? "true" : "false");
      button.textContent = isFavourite ? "♥" : "♡";
    }
  });
}

async function renderProducts(containerId, page = 1, limit = null) {
  const container = document.getElementById(containerId);

  if (!container) {
    return;
  }

  activePagination = {
    containerId,
    limit,
    renderFunction: renderProducts,
  };

  try {
    await loadProducts();

    const pageSize = limit && limit > 0 ? limit : PRODUCTS_PAGE_SIZE;
    const totalPages = Math.ceil(productsData.length / pageSize);

    page = getCurrentPage(page, totalPages);

    const start = (page - 1) * pageSize;
    const currentProducts = productsData.slice(start, start + pageSize);

    let html = "";

    currentProducts.forEach(function (product) {
      html += createProductCard(product);
    });

    container.innerHTML = html;

    const pagination = document.getElementById("pagination");

    if (pagination) {
      pagination.innerHTML = createPagination(totalPages, page);
    }
  } catch (error) {
    console.error(error);
    container.innerHTML = "<p>Unable to load products.</p>";
  }
}

// PRODUCT DETAIL

function createProductsGallery(product) {
  const images = [];

  if (product.image) {
    images.push(product.image);
  }

  if (product.images) {
    for (let i = 0; i < product.images.length; i++) {
      if (images.indexOf(product.images[i]) === -1) {
        images.push(product.images[i]);
      }
    }
  }

  if (images.length === 0) {
    return "";
  }

  let html = `
    <section class="product-gallery">
      <div class="product-gallery-main">
        <img src="${escapeHTML(images[0])}" alt="${escapeHTML(product.name)}">
      </div>

      <div class="product-gallery-list">
  `;

  for (let i = 0; i < images.length; i++) {
    html += `
      <div class="product-gallery-item">
        <img src="${escapeHTML(images[i])}" alt="${escapeHTML(product.name)}">
      </div>
    `;
  }

  html += `
      </div>
    </section>
  `;

  return html;
}

function createProductsSpecs(product) {
  if (!product.specifications) {
    return "";
  }

  let html = "";
  const specs = Object.entries(product.specifications);

  for (let i = 0; i < specs.length; i++) {
    const label = specs[i][0];
    const value = specs[i][1];

    if (value) {
      html += `
        <div class="product-spec-item">
          <span>${escapeHTML(label)}</span>
          <strong>${escapeHTML(value)}</strong>
        </div>
      `;
    }
  }

  return html;
}

function createProductsFeatures(product) {
  if (!product.features || product.features.length === 0) {
    return "";
  }

  let html = `
    <section class="product-features">
      <h2>PRODUCT FEATURES</h2>
      <ul>
  `;

  for (let i = 0; i < product.features.length; i++) {
    html += `<li>${escapeHTML(product.features[i])}</li>`;
  }

  html += `
      </ul>
    </section>
  `;

  return html;
}

async function renderProductDetail() {
  const content = document.querySelector(".content");

  if (!content) {
    return;
  }

  try {
    const products = await loadProducts();
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    const product = products.find(function (item) {
      return String(item.id) === id;
    });

    if (!product) {
      content.innerHTML = '<p class="no-results">Product not found.</p>';
      return;
    }

    const relatedProducts = [];

    if (product.relatedProducts) {
      for (let i = 0; i < product.relatedProducts.length; i++) {
        const relatedProduct = products.find(function (item) {
          return String(item.id) === String(product.relatedProducts[i]);
        });

        if (relatedProduct) {
          relatedProducts.push(relatedProduct);
        }
      }
    }

    const breadcrumb = document.getElementById("breadcrumb-product");

    if (breadcrumb) {
      breadcrumb.textContent = product.name;
    }

    const currentUser = getCurrentUser();

    const isInCart =
      currentUser &&
      Array.isArray(currentUser.cartList) &&
      currentUser.cartList.some(function (id) {
        return Number(id) === Number(product.id);
      });

    let relatedHTML = "";

    if (relatedProducts.length > 0) {
      relatedHTML = `
        <section class="related-products">
          <h2>RELATED PRODUCTS</h2>

          <div class="product-grid">
            ${relatedProducts.map(createProductCard).join("")}
          </div>
        </section>
      `;
    }

    let specificationsHTML = "";

    if (product.specifications) {
      specificationsHTML = `
        <section class="product-specifications">
          <h2>PRODUCT SPECIFICATIONS</h2>

          <div class="product-specs-grid">
            ${createProductsSpecs(product)}
          </div>
        </section>
      `;
    }

    let stockText = "Out of Stock";

    if (product.stock > 0) {
      stockText = "In Stock: " + product.stock;
    }

    content.innerHTML = `
      <section class="product-detail">
        ${createProductsGallery(product)}

        <div class="product-detail-content">
          <p class="product-brand">
            ${escapeHTML(product.brand).toUpperCase()}
          </p>

          <h1>${escapeHTML(product.name)}</h1>

          <p class="product-category">
            ${escapeHTML(product.category)}
          </p>

          <div class="product-price">
            <strong>${formatProductPrice(product.price)} VND</strong>

            ${
              product.oldPrice
                ? `<del>${formatProductPrice(product.oldPrice)} VND</del>`
                : ""
            }
          </div>

          <p class="product-short-description">
            ${escapeHTML(product.shortDescription)}
          </p>

          <p class="product-stock">${escapeHTML(stockText)}</p>

          <p class="product-warranty">
            Warranty: ${escapeHTML(product.warranty || "N/A")}
          </p>

          <div class="product-detail-actions">
            <button
              type="button"
              class="buy-now-btn"
              onclick="buyProductNow(${Number(product.id)})"
            >
              BUY NOW
            </button>

            <button
              type="button"
              class="add-cart-btn"
              id="product-cart-btn"
              onclick="toggleProductCart(${Number(product.id)})"
            >
              ${isInCart ? "REMOVE FROM CART" : "ADD TO CART"}
            </button>
          </div>
        </div>
      </section>

      <section class="product-description">
        <h2>PRODUCT DESCRIPTION</h2>
        <p>${escapeHTML(product.description)}</p>
      </section>

      ${specificationsHTML}

      ${createProductsFeatures(product)}

      ${relatedHTML}
    `;
  } catch (error) {
    console.error(error);
    content.innerHTML = "<p>Unable to load product details.</p>";
  }
}

// EXPORT

window.changePage = changePage;
window.addEventListener("popstate", handlePageChange);

window.renderCars = renderCars;
window.renderProducts = renderProducts;
window.addProductToCart = addProductToCart;
window.buyProductNow = buyProductNow;
window.toggleProductCart = toggleProductCart;
window.toggleCarFavourite = toggleCarFavourite;

export {
  renderCars,
  renderCarDetail,
  renderProducts,
  renderProductDetail,
  addProductToCart,
  buyProductNow,
  toggleProductCart,
  toggleCarFavourite,
};
