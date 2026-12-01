const deviceButtons = document.querySelectorAll(".device-button");

deviceButtons.forEach(button => {
    button.addEventListener("click", () => {
        const selectedDevice = button.dataset.choice;

        document.body.dataset.device = selectedDevice;

        deviceButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        localStorage.setItem("selectedDevice", selectedDevice);
    });
});

const savedDevice = localStorage.getItem("selectedDevice");

if (savedDevice) {
    document.body.dataset.device = savedDevice;

    deviceButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.choice === savedDevice
        );
    });
}

function enterClub() {
    window.location.href = "login.html";
}