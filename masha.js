
document.addEventListener("DOMContentLoaded", () => {

    const envelopeButton = document.getElementById("envelopeButton");
    const invitationPopup = document.querySelector(".invitation-popup");
    const invitationLetter = document.getElementById("invitationLetter");
    const envelopeHint = document.getElementById("envelopeHint");
    const invitationOverlay = document.getElementById("invitationOverlay");
    const closeInvitation = document.getElementById("closeInvitation");
    const birthdayCountdown = document.getElementById("birthdayCountdown");

    // Check that invitation elements exist
    if (
        !envelopeButton ||
        !invitationPopup ||
        !invitationLetter ||
        !envelopeHint ||
        !invitationOverlay ||
        !closeInvitation ||
        !birthdayCountdown
    ) {
        console.error("Masha's invitation elements were not found.");
        return;
    }

    // Show invitation after 10 seconds
    setTimeout(() => {
        invitationOverlay.style.display = "flex";
    }, 10000);


    // Open invitation
    envelopeButton.addEventListener("click", () => {

        invitationPopup.classList.add("open");

        envelopeButton.setAttribute("aria-expanded", "true");
        envelopeButton.hidden = true;
        envelopeHint.hidden = true;

        invitationLetter.hidden = false;
    });


    // Accept invitation
    closeInvitation.addEventListener("click", () => {

        invitationOverlay.style.display = "none";
        birthdayCountdown.hidden = false;

        updateCountdown();
    });


    // Birthday date
    function getNextBirthday() {

        const now = new Date();
        let year = now.getFullYear();

        let birthday = new Date(year, 11, 22, 0, 0, 0);

        if (birthday <= now) {
            birthday = new Date(year + 1, 11, 22, 0, 0, 0);
        }

        return birthday;
    }

    const birthdayDate = getNextBirthday();


    // Countdown
    function updateCountdown() {

        const now = new Date();

        const difference = Math.max(
            0,
            birthdayDate - now
        );

        const days = Math.floor(
            difference / (1000 * 60 * 60 * 24)
        );

        const hours = Math.floor(
            (difference / (1000 * 60 * 60)) % 24
        );

        const minutes = Math.floor(
            (difference / (1000 * 60)) % 60
        );

        const seconds = Math.floor(
            (difference / 1000) % 60
        );

        document.getElementById("days").textContent =
            String(days).padStart(2, "0");

        document.getElementById("hours").textContent =
            String(hours).padStart(2, "0");

        document.getElementById("minutes").textContent =
            String(minutes).padStart(2, "0");

        document.getElementById("seconds").textContent =
            String(seconds).padStart(2, "0");
    }

    // Start countdown
    updateCountdown();

    setInterval(updateCountdown, 1000);

});
