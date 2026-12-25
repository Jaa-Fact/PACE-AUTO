import { getCurrentUser } from "./user.js";

(function () {
  // Get account information
  let accountLink = document.getElementById("account-link");
  let activeUser = getCurrentUser();

  // Display account based on login status
  if (accountLink) {
    if (activeUser) {
      let savedAvatar = activeUser.avatar;

      accountLink.href = "./profile.html";
      accountLink.textContent = "";
      accountLink.classList.add("logged-in");
      accountLink.classList.remove("header-avatar-default");

      // Display saved avatar
      if (savedAvatar) {
        let avatar = document.createElement("img");

        avatar.src = savedAvatar;
        avatar.alt = "Profile";
        avatar.className = "header-avatar";

        accountLink.appendChild(avatar);
      } else {
        // Display default avatar
        accountLink.textContent = activeUser.username.charAt(0).toUpperCase();
        accountLink.classList.add("header-avatar-default");
      }
    } else {
      // Display login link
      accountLink.href = "./signin.html";
      accountLink.textContent = "LOG IN";
      accountLink.classList.remove("logged-in", "header-avatar-default");
    }
  }
})();
