(function () {
    const device = localStorage.getItem("selectedDevice") || "laptop";

    document.body.dataset.device = device;
})();
