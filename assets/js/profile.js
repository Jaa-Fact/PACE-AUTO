import {
  getCurrentUser,
  loadUserData,
  saveCurrentUser,
  logout,
} from "./user.js";

(function () {
  let userList = loadUserData();
  let activeUser = getCurrentUser();

  if (!activeUser) {
    window.location.href = "./signin.html";
    return;
  }

  // Find currently logged-in user
  let activeUserIndex = -1;

  for (let i = 0; i < userList.length; i++) {
    if (userList[i].username == activeUser.username) {
      activeUserIndex = i;
      break;
    }
  }

  if (activeUserIndex == -1) {
    localStorage.removeItem("currentUser");
    window.location.href = "./signin.html";
    return;
  }

  // Initialize user data
  if (!activeUser.cartList) {
    activeUser.cartList = [];
  }

  if (!activeUser.favouriteList) {
    activeUser.favouriteList = [];
  }

  let usernameValue = document.getElementById("username-value");
  let emailValue = document.getElementById("email-value");
  let passwordValue = document.getElementById("password-value");

  let usernameInput = document.getElementById("username-input");
  let emailInput = document.getElementById("email-input");

  let nowPasswordInput = document.getElementById("now-password-input");
  let newPasswordInput = document.getElementById("new-password-input");

  let passwordFields = document.getElementById("password-fields");

  let profileDisplayName = document.getElementById("profile-display-name");
  let profileDisplayEmail = document.getElementById("profile-display-email");

  let profileMessage = document.getElementById("profile-message");

  let logoutButton = document.getElementById("logout-button");

  let avatarImage = document.getElementById("avatar-image");
  let avatarUpload = document.getElementById("avatar-upload");

  // Save user data
  function saveUserList() {
    try {
      userList[activeUserIndex] = activeUser;

      localStorage.setItem("userList", JSON.stringify(userList));
      saveCurrentUser(activeUser);

      return true;
    } catch (error) {
      profileMessage.textContent = "* Unable to save changes.";
      return false;
    }
  }

  // Display profile information
  function displayProfile() {
    usernameValue.textContent = activeUser.username;
    emailValue.textContent = activeUser.email;
    passwordValue.textContent = "••••••••";

    profileDisplayName.textContent = activeUser.username;
    profileDisplayEmail.textContent = activeUser.email;

    if (activeUser.avatar) {
      avatarImage.src = activeUser.avatar;
    } else {
      avatarImage.src = "../assets/images/default-avatar.png";
    }
  }

  displayProfile();

  let editButtons = document.querySelectorAll(".edit-button");
  let saveButtons = document.querySelectorAll(".save-button");
  let cancelButtons = document.querySelectorAll(".cancel-button");

  function getProfileElements(field) {
    return {
      value: document.getElementById(field + "-value"),
      edit: document.querySelector('.edit-button[data-field="' + field + '"]'),
      save: document.querySelector('.save-button[data-field="' + field + '"]'),
      cancel: document.querySelector(
        '.cancel-button[data-field="' + field + '"]',
      ),
    };
  }

  // Edit profile
  function editProfile(field) {
    let elements = getProfileElements(field);

    if (field == "username") {
      usernameInput.value = activeUser.username;
      usernameInput.style.display = "block";
    } else if (field == "email") {
      emailInput.value = activeUser.email;
      emailInput.style.display = "block";
    } else if (field == "password") {
      nowPasswordInput.value = "";
      newPasswordInput.value = "";
      passwordFields.style.display = "flex";
    }

    elements.value.style.display = "none";
    elements.edit.style.display = "none";
    elements.save.style.display = "block";
    elements.cancel.style.display = "block";

    profileMessage.textContent = "";

    if (field == "password") {
      nowPasswordInput.focus();
    } else if (field == "username") {
      usernameInput.focus();
    } else {
      emailInput.focus();
    }
  }

  for (let i = 0; i < editButtons.length; i++) {
    editButtons[i].addEventListener("click", function () {
      editProfile(this.dataset.field);
    });
  }

  // Save profile changes
  function saveProfile(field) {
    let elements = getProfileElements(field);
    let newValue = "";

    if (field == "username") {
      newValue = usernameInput.value.trim();

      if (newValue == "") {
        profileMessage.textContent = "* This field cannot be empty.";
        usernameInput.focus();
        return;
      }

      for (let i = 0; i < userList.length; i++) {
        if (userList[i].username == newValue && i != activeUserIndex) {
          profileMessage.textContent = "* This username already exists.";
          usernameInput.focus();
          return;
        }
      }

      activeUser.username = newValue;
    } else if (field == "email") {
      newValue = emailInput.value.trim();

      if (newValue == "") {
        profileMessage.textContent = "* This field cannot be empty.";
        emailInput.focus();
        return;
      }

      let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(newValue)) {
        profileMessage.textContent = "* Invalid email address.";
        emailInput.focus();
        return;
      }

      for (let i = 0; i < userList.length; i++) {
        if (userList[i].email == newValue && i != activeUserIndex) {
          profileMessage.textContent = "* This email already exists.";
          emailInput.focus();
          return;
        }
      }

      activeUser.email = newValue;
    } else if (field == "password") {
      let nowPassword = nowPasswordInput.value;
      let newPassword = newPasswordInput.value;

      if (nowPassword == "" || newPassword == "") {
        profileMessage.textContent = "* Please fill in both password fields.";

        if (nowPassword == "") {
          nowPasswordInput.focus();
        } else {
          newPasswordInput.focus();
        }

        return;
      }

      if (nowPassword !== activeUser.password) {
        profileMessage.textContent = "* Now password is incorrect.";
        nowPasswordInput.focus();
        return;
      }

      if (newPassword == activeUser.password) {
        profileMessage.textContent = "* New password must be different.";
        newPasswordInput.focus();
        return;
      }

      activeUser.password = newPassword;
    }

    if (!saveUserList()) {
      return;
    }

    displayProfile();

    elements.value.style.display = "block";

    if (field == "username") {
      usernameInput.style.display = "none";
    } else if (field == "email") {
      emailInput.style.display = "none";
    } else if (field == "password") {
      passwordFields.style.display = "none";
      nowPasswordInput.value = "";
      newPasswordInput.value = "";
    }

    elements.edit.style.display = "block";
    elements.save.style.display = "none";
    elements.cancel.style.display = "none";

    profileMessage.textContent = "* Changes saved successfully.";
  }

  for (let i = 0; i < saveButtons.length; i++) {
    saveButtons[i].addEventListener("click", function () {
      saveProfile(this.dataset.field);
    });
  }

  // Cancel profile changes
  function cancelEdit(field) {
    let elements = getProfileElements(field);

    if (field == "username") {
      usernameInput.value = activeUser.username;
      usernameInput.style.display = "none";
    } else if (field == "email") {
      emailInput.value = activeUser.email;
      emailInput.style.display = "none";
    } else if (field == "password") {
      nowPasswordInput.value = "";
      newPasswordInput.value = "";
      passwordFields.style.display = "none";
    }

    elements.value.style.display = "block";
    elements.edit.style.display = "block";
    elements.save.style.display = "none";
    elements.cancel.style.display = "none";

    profileMessage.textContent = "";
  }

  for (let i = 0; i < cancelButtons.length; i++) {
    cancelButtons[i].addEventListener("click", function () {
      cancelEdit(this.dataset.field);
    });
  }

  // Logout
  if (logoutButton) {
    logoutButton.addEventListener("click", function () {
      logout();
      window.location.href = "./signin.html";
    });
  }

  // Upload avatar
  if (avatarUpload) {
    avatarUpload.addEventListener("change", function () {
      let file = this.files[0];

      if (!file || !file.type.startsWith("image/")) {
        profileMessage.textContent = "* Please select a valid image.";
        this.value = "";
        return;
      }

      let reader = new FileReader();

      reader.onload = function (event) {
        let image = new Image();

        image.onload = function () {
          let canvas = document.createElement("canvas");
          let context = canvas.getContext("2d");

          let maxSize = 500;
          let scale = Math.min(
            maxSize / image.width,
            maxSize / image.height,
            1,
          );

          canvas.width = image.width * scale;
          canvas.height = image.height * scale;

          context.drawImage(image, 0, 0, canvas.width, canvas.height);

          let imageData = canvas.toDataURL("image/jpeg", 0.8);

          activeUser.avatar = imageData;

          if (saveUserList()) {
            avatarImage.src = imageData;
            profileMessage.textContent =
              "* Profile photo updated successfully.";
            window.location.reload();
          }

          avatarUpload.value = "";
        };

        image.onerror = function () {
          profileMessage.textContent = "* Unable to load this image.";
          avatarUpload.value = "";
        };

        image.src = event.target.result;
      };

      reader.onerror = function () {
        profileMessage.textContent = "* Unable to read this image.";
        avatarUpload.value = "";
      };

      reader.readAsDataURL(file);
    });
  }

  // MY GARAGE

  let garageTabs = document.querySelectorAll(".garage-tab");
  let favouritePanel = document.getElementById("favourite-panel");
  let cartPanel = document.getElementById("cart-panel");

  let favouriteList = document.getElementById("favourite-list");
  let cartList = document.getElementById("cart-list");

  let favouriteEmpty = document.getElementById("favourite-empty");
  let cartEmpty = document.getElementById("cart-empty");

  let carsData = [];
  let productsData = [];

  // Escape HTML
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      }[character];
    });
  }

  // Load car and product data
  async function loadGarageData() {
    try {
      let [carsResponse, productsResponse] = await Promise.all([
        fetch("../assets/data/cars.json"),
        fetch("../assets/data/products.json"),
      ]);

      if (!carsResponse.ok || !productsResponse.ok) {
        throw new Error("Unable to load garage data.");
      }

      let carsJson = await carsResponse.json();
      let productsJson = await productsResponse.json();

      carsData = carsJson.carsList || carsJson.carList || [];
      productsData = productsJson.productList || [];

      renderFavourite();
      renderCart();
    } catch (error) {
      favouriteList.innerHTML = "";
      cartList.innerHTML = "";

      favouriteEmpty.textContent = "UNABLE TO LOAD CAR DATA";
      cartEmpty.textContent = "UNABLE TO LOAD PRODUCT DATA";

      favouriteEmpty.style.display = "block";
      cartEmpty.style.display = "block";

      console.error(error);
    }
  }

  // Save garage data
  function saveGarageData() {
    userList[activeUserIndex] = activeUser;

    localStorage.setItem("userList", JSON.stringify(userList));
    saveCurrentUser(activeUser);
  }

  // Render favourite cars
  function renderFavourite() {
    let savedCars = activeUser.favouriteList || [];

    let favouriteCars = carsData.filter(function (car) {
      return savedCars.some(function (id) {
        return String(id) == String(car.id);
      });
    });

    favouriteList.innerHTML = "";

    if (favouriteCars.length == 0) {
      favouriteEmpty.style.display = "block";
      return;
    }

    favouriteEmpty.style.display = "none";

    favouriteList.innerHTML = favouriteCars
      .map(function (car) {
        return `
          <article class="garage-card">
            <a href="./detail.html?id=${encodeURIComponent(car.id)}" class="garage-card-link">
              <img
                src="${escapeHTML(car.heroImage)}"
                alt="${escapeHTML(car.model)}"
                class="garage-card-image"
              >

              <div class="garage-card-info">
                <p>${escapeHTML(car.brand)}</p>
                <h3>${escapeHTML(car.model)}</h3>
                <span>${escapeHTML(car.year || "")}</span>
              </div>
            </a>

            <button
              type="button"
              class="garage-remove"
              data-type="favourite"
              data-id="${escapeHTML(car.id)}"
            >
              REMOVE
            </button>
          </article>
        `;
      })
      .join("");
  }

  // Render cart products
  function renderCart() {
    let savedProducts = activeUser.cartList || [];

    let cartProducts = productsData.filter(function (product) {
      return savedProducts.some(function (id) {
        return String(id) == String(product.id);
      });
    });

    cartList.innerHTML = "";

    if (cartProducts.length == 0) {
      cartEmpty.style.display = "block";
      return;
    }

    cartEmpty.style.display = "none";

    cartList.innerHTML = cartProducts
      .map(function (product) {
        return `
          <article class="garage-card">
            <a href="./product.html?id=${encodeURIComponent(product.id)}" class="garage-card-link">
              <img
                src="${escapeHTML(product.image)}"
                alt="${escapeHTML(product.name)}"
                class="garage-card-image"
              >

              <div class="garage-card-info">
                <p>${escapeHTML(product.brand || "PACE AUTO SHOP")}</p>
                <h3>${escapeHTML(product.name)}</h3>
                <span>${escapeHTML(product.price || "")} VND</span>
              </div>
            </a>

            <button
              type="button"
              class="garage-remove"
              data-type="cart"
              data-id="${escapeHTML(product.id)}"
            >
              REMOVE
            </button>
          </article>
        `;
      })
      .join("");
  }

  // Switch garage tabs
  for (let i = 0; i < garageTabs.length; i++) {
    garageTabs[i].addEventListener("click", function () {
      let selectedTab = this.dataset.tab;

      for (let j = 0; j < garageTabs.length; j++) {
        garageTabs[j].classList.remove("active");
      }

      this.classList.add("active");

      favouritePanel.classList.toggle("active", selectedTab == "favourite");
      cartPanel.classList.toggle("active", selectedTab == "cart");
    });
  }

  // Remove garage items
  document.addEventListener("click", function (event) {
    let removeButton = event.target.closest(".garage-remove");

    if (!removeButton) {
      return;
    }

    let itemId = removeButton.dataset.id;

    if (removeButton.dataset.type == "favourite") {
      activeUser.favouriteList = activeUser.favouriteList.filter(function (id) {
        return String(id) != String(itemId);
      });

      saveGarageData();
      renderFavourite();
    } else if (removeButton.dataset.type == "cart") {
      activeUser.cartList = activeUser.cartList.filter(function (id) {
        return String(id) != String(itemId);
      });

      saveGarageData();
      renderCart();
    }
  });

  loadGarageData();
})();
