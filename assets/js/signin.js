import { loadUserData, getCurrentUser } from "./user.js";

if (getCurrentUser()) {
  window.location.href = "./index.html";
}

let localUserData = loadUserData();

let nameInput = document.getElementById("name");
let passwordInput = document.getElementById("password");

let nameError = document.getElementById("name-error");
let passwordError = document.getElementById("password-error");

let loginBtn = document.querySelector(".login-btn");
let guestButton = document.getElementById("guest-button");

function validateLogin(username, password) {
  nameError.textContent = "";
  passwordError.textContent = "";

  let check = true;

  if (username.trim() == "") {
    nameError.textContent = "* Please enter your name.";
    check = false;
  }

  if (password == "") {
    passwordError.textContent = "* Please enter your password.";
    check = false;
  }

  if (check == true) {
    for (let i = 0; i < localUserData.length; i++) {
      if (username == localUserData[i].username) {
        if (password == localUserData[i].password) {
          // Khởi tạo dữ liệu nếu tài khoản chưa có
          if (!localUserData[i].cartList) {
            localUserData[i].cartList = [];
          }

          if (!localUserData[i].favouriteList) {
            localUserData[i].favouriteList = [];
          }

          // Cập nhật userList
          localStorage.setItem("userList", JSON.stringify(localUserData));

          // Lưu tài khoản hiện tại
          localStorage.setItem("currentUser", JSON.stringify(localUserData[i]));

          return true;
        } else {
          passwordError.textContent = "* Incorrect password.";
          return false;
        }
      }
    }

    nameError.textContent = "* This account is not registered.";
    check = false;
  }

  return check;
}

function handleLogin(event) {
  event.preventDefault();

  let userName = nameInput.value;
  let password = passwordInput.value;

  if (validateLogin(userName, password) == true) {
    alert("Login successfully!");
    window.location.href = "./index.html";
  }
}

function handleGuest() {
  localStorage.removeItem("currentUser");
  window.location.href = "./index.html";
}

loginBtn.addEventListener("click", handleLogin);

if (guestButton) {
  guestButton.addEventListener("click", handleGuest);
}
