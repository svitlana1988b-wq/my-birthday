
(() => {
    const canvas = document.createElement("canvas");
    canvas.id = "birthday-snow";
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");

    let width, height, dpr;
    let flakes = [];
    let snow = [];
    let mouse = { x: -1000, y: -1000 };
    let gravityX = 0;
    let gravityY = 1;
    let lastTime = 0;

    const settings = {
        count: 100,
        maxRadius: 2.8,
        pileSize: 7,
        cursorRadius: 65
    };

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 1.5);

        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const oldSnow = snow;
        const segments = Math.ceil(width / settings.pileSize) + 1;
        snow = new Array(segments).fill(0);

        if (oldSnow.length) {
            oldSnow.forEach((value, i) => {
                const x = i / oldSnow.length * width;
                const index = Math.min(
                    segments - 1,
                    Math.floor(x / settings.pileSize)
                );
                snow[index] = Math.max(snow[index], value);
            });
        }

        flakes = Array.from(
            { length: settings.count },
            () => createFlake(true)
        );
    }

    function createFlake(randomY = false) {
        return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : -10,
            r: 0.5 + Math.random() * settings.maxRadius,
            speed: 0.5 + Math.random() * 1.5,
            drift: (Math.random() - 0.5) * 0.5,
            alpha: 0.25 + Math.random() * 0.7,
            phase: Math.random() * Math.PI * 2
        };
    }

    function getSnowHeight(x) {
        const index = Math.max(
            0,
            Math.min(snow.length - 1, Math.floor(x / settings.pileSize))
        );
        return snow[index] || 0;
    }

    function depositSnow(x, amount) {
        const index = Math.floor(x / settings.pileSize);

        for (let i = -2; i <= 2; i++) {
            const target = index + i;
            if (target < 0 || target >= snow.length) continue;

            const distance = Math.abs(i);
            snow[target] += amount * (1 - distance / 3);
            snow[target] = Math.min(snow[target], 85);
        }
    }

    function drawSnow() {
        ctx.beginPath();
        ctx.moveTo(0, height);

        for (let i = 0; i < snow.length; i++) {
            const x = i * settings.pileSize;
            const y = height - snow[i];

            ctx.lineTo(x, y);
        }

        ctx.lineTo(width, height);
        ctx.closePath();

        const gradient = ctx.createLinearGradient(
            0, height - 85, 0, height
        );

        gradient.addColorStop(0, "rgba(255,255,255,0.96)");
        gradient.addColorStop(1, "rgba(235,242,255,0.98)");

        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.beginPath();

        for (let i = 0; i < snow.length; i++) {
            const x = i * settings.pileSize;
            const y = height - snow[i];

            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = "rgba(255,255,255,0.9)";
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    function clearSnow() {
        if (mouse.y < height - 110) return;

        for (let i = 0; i < snow.length; i++) {
            const x = i * settings.pileSize;
            const distance = Math.abs(x - mouse.x);

            if (distance < settings.cursorRadius) {
                const strength = 1 - distance / settings.cursorRadius;
                snow[i] = Math.max(0, snow[i] - strength * 3);
            }
        }
    }

    function update(delta) {
        const factor = Math.min(delta / 16.67, 2);

        flakes.forEach((flake, index) => {
            flake.phase += 0.015 * factor;

            flake.x += (
                gravityX * flake.speed * 2 +
                flake.drift +
                Math.sin(flake.phase) * 0.25
            ) * factor;

            flake.y += (
                gravityY * flake.speed +
                0.35
            ) * factor;

            flake.x += 0.03 * gravityX * factor;

            if (
                flake.y >= height - getSnowHeight(flake.x) &&
                gravityY > 0
            ) {
                depositSnow(flake.x, 0.65);
                flakes[index] = createFlake();
            } else if (
                flake.y > height + 20 ||
                flake.x < -30 ||
                flake.x > width + 30
            ) {
                flakes[index] = createFlake();
            }
        });
    }

    function drawFlakes() {
        flakes.forEach(flake => {
            ctx.beginPath();
            ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,255,255,${flake.alpha})`;
            ctx.fill();
        });
    }

    function animate(time) {
        const delta = lastTime ? time - lastTime : 16.67;
        lastTime = time;

        ctx.clearRect(0, 0, width, height);

        update(delta);
        clearSnow();
        drawSnow();
        drawFlakes();

        requestAnimationFrame(animate);
    }

    window.addEventListener("pointermove", event => {
        mouse.x = event.clientX;
        mouse.y = event.clientY;
    });

    window.addEventListener("pointerleave", () => {
        mouse.x = -1000;
        mouse.y = -1000;
    });

    window.addEventListener("resize", resize);

    // DEVICE TILT

    function handleOrientation(event) {
        if (event.gamma === null) return;

        gravityX = Math.max(-1, Math.min(1, event.gamma / 45));
        gravityY = Math.max(0.25, Math.min(1.5, 1 + (event.beta || 0) / 180));
    }

    if ("DeviceOrientationEvent" in window) {
        window.addEventListener("deviceorientation", handleOrientation);

        if (typeof DeviceOrientationEvent.requestPermission === "function") {
            const button = document.createElement("button");
            button.id = "snow-tilt-button";
            button.textContent = "Увімкнути нахил";
            document.body.appendChild(button);

            button.addEventListener("click", async () => {
                try {
                    const permission =
                        await DeviceOrientationEvent.requestPermission();

                    if (permission === "granted") {
                        window.addEventListener(
                            "deviceorientation",
                            handleOrientation
                        );
                    }

                    button.remove();
                } catch (error) {
                    button.textContent = "Нахил недоступний";
                }
            });
        }
    }

    resize();
    requestAnimationFrame(animate);
})();

(() => {
    const canvas = document.createElement("canvas");
    canvas.id = "birthday-snow";
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");

    let width, height, dpr;
    let flakes = [];
    let snow = [];
    let mouse = { x: -1000, y: -1000 };
    let gravityX = 0;
    let gravityY = 1;
    let lastTime = 0;

    const settings = {
        count: 100,
        maxRadius: 2.8,
        pileSize: 7,
        cursorRadius: 65
    };

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 1.5);

        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const oldSnow = snow;
        const segments = Math.ceil(width / settings.pileSize) + 1;
        snow = new Array(segments).fill(0);

        if (oldSnow.length) {
            oldSnow.forEach((value, i) => {
                const x = i / oldSnow.length * width;
                const index = Math.min(
                    segments - 1,
                    Math.floor(x / settings.pileSize)
                );
                snow[index] = Math.max(snow[index], value);
            });
        }

        flakes = Array.from(
            { length: settings.count },
            () => createFlake(true)
        );
    }

    function createFlake(randomY = false) {
        return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : -10,
            r: 0.5 + Math.random() * settings.maxRadius,
            speed: 0.5 + Math.random() * 1.5,
            drift: (Math.random() - 0.5) * 0.5,
            alpha: 0.25 + Math.random() * 0.7,
            phase: Math.random() * Math.PI * 2
        };
    }

    function getSnowHeight(x) {
        const index = Math.max(
            0,
            Math.min(snow.length - 1, Math.floor(x / settings.pileSize))
        );
        return snow[index] || 0;
    }

    function depositSnow(x, amount) {
        const index = Math.floor(x / settings.pileSize);

        for (let i = -2; i <= 2; i++) {
            const target = index + i;
            if (target < 0 || target >= snow.length) continue;

            const distance = Math.abs(i);
            snow[target] += amount * (1 - distance / 3);
            snow[target] = Math.min(snow[target], 85);
        }
    }

    function drawSnow() {
        ctx.beginPath();
        ctx.moveTo(0, height);

        for (let i = 0; i < snow.length; i++) {
            const x = i * settings.pileSize;
            const y = height - snow[i];

            ctx.lineTo(x, y);
        }

        ctx.lineTo(width, height);
        ctx.closePath();

        const gradient = ctx.createLinearGradient(
            0, height - 85, 0, height
        );

        gradient.addColorStop(0, "rgba(255,255,255,0.96)");
        gradient.addColorStop(1, "rgba(235,242,255,0.98)");

        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.beginPath();

        for (let i = 0; i < snow.length; i++) {
            const x = i * settings.pileSize;
            const y = height - snow[i];

            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = "rgba(255,255,255,0.9)";
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    function clearSnow() {
        if (mouse.y < height - 110) return;

        for (let i = 0; i < snow.length; i++) {
            const x = i * settings.pileSize;
            const distance = Math.abs(x - mouse.x);

            if (distance < settings.cursorRadius) {
                const strength = 1 - distance / settings.cursorRadius;
                snow[i] = Math.max(0, snow[i] - strength * 3);
            }
        }
    }

    function update(delta) {
        const factor = Math.min(delta / 16.67, 2);

        flakes.forEach((flake, index) => {
            flake.phase += 0.015 * factor;

            flake.x += (
                gravityX * flake.speed * 2 +
                flake.drift +
                Math.sin(flake.phase) * 0.25
            ) * factor;

            flake.y += (
                gravityY * flake.speed +
                0.35
            ) * factor;

            flake.x += 0.03 * gravityX * factor;

            if (
                flake.y >= height - getSnowHeight(flake.x) &&
                gravityY > 0
            ) {
                depositSnow(flake.x, 0.65);
                flakes[index] = createFlake();
            } else if (
                flake.y > height + 20 ||
                flake.x < -30 ||
                flake.x > width + 30
            ) {
                flakes[index] = createFlake();
            }
        });
    }

    function drawFlakes() {
        flakes.forEach(flake => {
            ctx.beginPath();
            ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,255,255,${flake.alpha})`;
            ctx.fill();
        });
    }

    function animate(time) {
        const delta = lastTime ? time - lastTime : 16.67;
        lastTime = time;

        ctx.clearRect(0, 0, width, height);

        update(delta);
        clearSnow();
        drawSnow();
        drawFlakes();

        requestAnimationFrame(animate);
    }

    window.addEventListener("pointermove", event => {
        mouse.x = event.clientX;
        mouse.y = event.clientY;
    });

    window.addEventListener("pointerleave", () => {
        mouse.x = -1000;
        mouse.y = -1000;
    });

    window.addEventListener("resize", resize);

    // DEVICE TILT

    function handleOrientation(event) {
        if (event.gamma === null) return;

        gravityX = Math.max(-1, Math.min(1, event.gamma / 45));
        gravityY = Math.max(0.25, Math.min(1.5, 1 + (event.beta || 0) / 180));
    }

    if ("DeviceOrientationEvent" in window) {
        window.addEventListener("deviceorientation", handleOrientation);

        if (typeof DeviceOrientationEvent.requestPermission === "function") {
            const button = document.createElement("button");
            button.id = "snow-tilt-button";
            button.textContent = "Увімкнути нахил";
            document.body.appendChild(button);

            button.addEventListener("click", async () => {
                try {
                    const permission =
                        await DeviceOrientationEvent.requestPermission();

                    if (permission === "granted") {
                        window.addEventListener(
                            "deviceorientation",
                            handleOrientation
                        );
                    }

                    button.remove();
                } catch (error) {
                    button.textContent = "Нахил недоступний";
                }
            });
        }
    }

    resize();
    requestAnimationFrame(animate);
})();
