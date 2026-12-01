/* ===== RESTORE SELECTED DEVICE ===== */

const savedDevice = localStorage.getItem("selectedDevice");

if (["phone", "tablet", "laptop"].includes(savedDevice)) {
    document.body.dataset.device = savedDevice;
}

// ===== USER SELECTION =====

const userCards = document.querySelectorAll(".user-card");
const passwordInput = document.getElementById("password");
const loginMessage = document.getElementById("loginMessage");

let selectedUser = null;

userCards.forEach(card => {
    card.addEventListener("click", () => {

        selectedUser = card.dataset.user;

        userCards.forEach(item => {
            item.classList.remove("active");
        });

        card.classList.add("active");

        passwordInput.value = "";
        loginMessage.textContent = "";

        passwordInput.focus();
    });
});


// ===== SHOW / HIDE PASSWORD =====

const showPasswordButton =
    document.getElementById("showPassword");

showPasswordButton.addEventListener("click", () => {

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        showPasswordButton.textContent = "◎";
    } else {
        passwordInput.type = "password";
        showPasswordButton.textContent = "◉";
    }

});


// ===== LOGIN BUTTON =====

const loginButton = document.getElementById("loginButton");

loginButton.addEventListener("click", () => {

    const password = passwordInput.value;

    if (!selectedUser) {
        loginMessage.textContent =
            "Please choose your name first ♡";
        return;
    }

    if (!password.trim()) {
        loginMessage.textContent =
            "Please enter your password ♡";
        return;
    }

    const userPages = {
        anya: "anya.html",
        masha: "masha.html",
        nastya: "nastya.html",
        anita: "anita.html"
    };

    const userKey = selectedUser.trim().toLowerCase();
    const destination = userPages[userKey];

    if (!destination) {
        loginMessage.textContent =
            "Something went wrong. Please try again ♡";
        return;
    }

    window.location.href = destination;

});


// ===== ENTER KEY =====

passwordInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        loginButton.click();
    }

});