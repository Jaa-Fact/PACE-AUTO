let mockuserData = [
  {
    username: "admin",
    password: 123456,
    email: "admin@gmail.com",
    cartList: [],
    favouriteList: [],
  },
  {
    username: "Phat",
    password: 123456,
    email: "nguyenhoanggiaphat1502@gmail.com",
    cartList: [],
    favouriteList: [],
  },
];

// Lấy danh sách người dùng
function loadUserData() {
  let userData = JSON.parse(localStorage.getItem("userList"));

  if (!userData) {
    userData = mockuserData;
    localStorage.setItem("userList", JSON.stringify(userData));
  }

  // Khởi tạo dữ liệu cho tài khoản cũ
  for (let i = 0; i < userData.length; i++) {
    if (!userData[i].cartList) {
      userData[i].cartList = [];
    }

    if (!userData[i].favouriteList) {
      userData[i].favouriteList = [];
    }
  }

  localStorage.setItem("userList", JSON.stringify(userData));

  return userData;
}

// Lấy tài khoản hiện tại
function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

// Lưu thay đổi vào currentUser
function saveCurrentUser(currentUser) {
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
}

// Thêm hoặc xóa xe yêu thích
function toggleFavourite(carId) {
  let currentUser = getCurrentUser();

  if (!currentUser) {
    alert("Please sign in first.");
    window.location.href = "./signin.html";
    return;
  }

  if (!currentUser.favouriteList) {
    currentUser.favouriteList = [];
  }

  carId = Number(carId);

  if (currentUser.favouriteList.includes(carId)) {
    currentUser.favouriteList = currentUser.favouriteList.filter(
      (id) => id !== carId,
    );
  } else {
    currentUser.favouriteList.push(carId);
  }

  saveCurrentUser(currentUser);
}

// Thêm sản phẩm vào giỏ hàng
function addProductToCart(productId) {
  let currentUser = getCurrentUser();

  if (!currentUser) {
    alert("Please sign in first.");
    window.location.href = "./signin.html";
    return;
  }

  if (!currentUser.cartList) {
    currentUser.cartList = [];
  }

  productId = Number(productId);

  if (!currentUser.cartList.includes(productId)) {
    currentUser.cartList.push(productId);
  }

  saveCurrentUser(currentUser);
}

// Xóa sản phẩm khỏi giỏ hàng
function removeProductFromCart(productId) {
  let currentUser = getCurrentUser();

  if (!currentUser) {
    alert("Please sign in first.");
    window.location.href = "./signin.html";
    return;
  }

  if (!currentUser.cartList) {
    currentUser.cartList = [];
  }

  productId = Number(productId);

  currentUser.cartList = currentUser.cartList.filter(
    (id) => Number(id) !== productId,
  );

  saveCurrentUser(currentUser);
}

// Đồng bộ currentUser vào userList
function syncUserData() {
  let currentUser = getCurrentUser();

  if (!currentUser) {
    return;
  }

  let userData = loadUserData();

  for (let i = 0; i < userData.length; i++) {
    if (userData[i].username == currentUser.username) {
      userData[i] = currentUser;
      break;
    }
  }

  localStorage.setItem("userList", JSON.stringify(userData));
}

// Đăng xuất
function logout() {
  syncUserData();
  localStorage.removeItem("currentUser");
}

export {
  loadUserData,
  getCurrentUser,
  saveCurrentUser,
  toggleFavourite,
  addProductToCart,
  removeProductFromCart,
  syncUserData,
  logout,
};
