// Lấy các phần tử HTML
let nameInput = document.getElementById("name");
let emailInput = document.getElementById("email");
let passwordInput = document.getElementById("password");
let confirmPasswordInput = document.getElementById("confirm-password");
let termsInput = document.getElementById("terms");

let nameError = document.getElementById("name-error");
let emailError = document.getElementById("email-error");
let passwordError = document.getElementById("password-error");
let confirmPasswordError = document.getElementById("confirm-password-error");
let termsError = document.getElementById("terms-error");

let registerBtn = document.querySelector(".register-btn");

import { loadUserData } from "./user.js";

let localUserData = loadUserData();

// Hàm kiểm tra dữ liệu đăng ký
function validateRegister(name, email, password, confirmPassword) {
  // Xóa thông báo cũ
  nameError.textContent = "";
  emailError.textContent = "";
  passwordError.textContent = "";
  confirmPasswordError.textContent = "";
  termsError.textContent = "";

  // Flag
  let check = true;

  // Kiểm tra Name
  if (name == "") {
    nameError.textContent = "* Please enter your name.";
    check = false;
  }

  // Kiểm tra Email
  if (email == "") {
    emailError.textContent = "* Please enter your email.";
    check = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    emailError.textContent = "* Please enter a valid email.";
    check = false;
  }

  // Kiểm tra Password
  if (password == "") {
    passwordError.textContent = "* Please enter your password.";
    check = false;
  } else if (password.length < 6) {
    passwordError.textContent =
      "* The password must be at least 6 characters long.";
    check = false;
  }

  // Kiểm tra Confirm Password
  if (confirmPassword == "") {
    confirmPasswordError.textContent = "* Please confirm your password.";
    check = false;
  } else if (confirmPassword.length < 6) {
    confirmPasswordError.textContent =
      "* The confirm password must be at least 6 characters long.";
    check = false;
  } else if (password != confirmPassword) {
    confirmPasswordError.textContent = "* Passwords do not match.";
    check = false;
  }

  // Kiểm tra Terms
  if (!termsInput.checked) {
    termsError.textContent = "* Please agree to the Terms and Privacy Policy.";
    check = false;
  }

  // Kiểm tra trùng tk
  if (check) {
    for (let i = 0; i < localUserData.length; i++) {
      if (name == localUserData[i].username) {
        nameError.textContent = "* This username is already registered.";
        check = false;
      }

      if (email == localUserData[i].email) {
        emailError.textContent = "* This email is already registered.";
        check = false;
      }
    }
  }
  return check;
}

// Hàm xử lý đăng ký
function handleRegister(event) {
  event.preventDefault();

  // Lấy dữ liệu
  let name = nameInput.value.trim();
  let email = emailInput.value.trim();
  let password = passwordInput.value;
  let confirmPassword = confirmPasswordInput.value;

  // Kiểm tra dữ liệu
  if (validateRegister(name, email, password, confirmPassword) == true) {
    // Tạo tài khoản mới
    let newUser = {
      username: name,
      email: email,
      password: password,
      cartList: [],
      favouriteList: [],
    };

    // Thêm tài khoản
    localUserData.push(newUser);

    // Cập nhật Local Storage
    localStorage.setItem("userList", JSON.stringify(localUserData));

    alert("Registration successfully!");

    window.location.href = "./signin.html";
  }
}

// Bắt sự kiện click
registerBtn.addEventListener("click", handleRegister);
