let score = 0;
let lives = 3;
const totalFruits = document.querySelectorAll('#itemsContainer img[data-type="fruit"]').length;

document.getElementById("totalFruits").textContent = totalFruits;
document.getElementById("year").textContent = new Date().getFullYear();

function drag(event) {
    if (lives <= 0 || score >= totalFruits) {
        event.preventDefault();
        return;
    }
    event.dataTransfer.setData("text", event.target.id);
}

function allowDrag(event) {
    event.preventDefault();
    document.getElementById("dropArea").classList.add("drag-over");
}

function dragLeave(event) {
    document.getElementById("dropArea").classList.remove("drag-over");
}

function drop(event) {
    event.preventDefault();
    const dropArea = document.getElementById("dropArea");
    dropArea.classList.remove("drag-over");

    if (lives <= 0 || score >= totalFruits) return;

    const imageId = event.dataTransfer.getData("text");
    const image = document.getElementById(imageId);
    const message = document.getElementById("message");

    if (!image || image.classList.contains("used")) return;

    if (image.dataset.type === "fruit") {
        const newImage = image.cloneNode(true);
        newImage.removeAttribute("ondragstart");
        newImage.removeAttribute("draggable");
        newImage.style.cursor = "default";
        dropArea.appendChild(newImage);

        image.classList.add("used");
        image.setAttribute("draggable", "false");

        score++;
        document.getElementById("score").textContent = score;

        if (score === totalFruits) {
            playSound("win");
            launchConfetti();
            message.textContent = "🎉 Awesome! You collected all the fruits!";
            message.style.color = "green";
        } else {
            playSound("success");
            message.textContent = "✅ Accepted! This is a fruit.";
            message.style.color = "green";
        }
    } else {
        playSound("error");
        lives--;
        updateLivesDisplay();

        if (lives === 0) {
            message.textContent = "💔 Game Over! Too many vegetables. Click Restart!";
            message.style.color = "red";
        } else {
            message.textContent = "❌ Rejected! Vegetables are not allowed.";
            message.style.color = "red";
        }
    }
}

function updateLivesDisplay() {
    const livesSpan = document.getElementById("lives");
    livesSpan.textContent = "❤️".repeat(lives) + "🖤".repeat(3 - lives);
}

function toggleTheme() {
    document.body.classList.toggle("dark-mode");
    const btn = document.getElementById("themeBtn");
    if (document.body.classList.contains("dark-mode")) {
        btn.textContent = "☀️ Light Mode";
    } else {
        btn.textContent = "🌙 Dark Mode";
    }
}

// دعم الموبايل: الضغط على الصورة يرميها في السلة مباشرة
document.querySelectorAll("#itemsContainer img").forEach(img => {
    img.addEventListener("click", () => {
        if (img.classList.contains("used") || lives <= 0 || score >= totalFruits) return;
        const fakeEvent = {
            preventDefault: () => {},
            dataTransfer: { getData: () => img.id }
        };
        drop(fakeEvent);
    });
});

// تشغيل صوت بسيط بالـ Web Audio API
function playSound(type) {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    if (type === "success") {
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        oscillator.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.25);
    } else if (type === "error") {
        oscillator.type = "sawtooth";
        oscillator.frequency.setValueAtTime(220, audioCtx.currentTime);
        oscillator.frequency.setValueAtTime(160, audioCtx.currentTime + 0.15);
        gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.3);
    } else if (type === "win") {
        oscillator.type = "triangle";
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        oscillator.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.12);
        oscillator.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.24);
        gainNode.gain.setValueAtTime(0.25, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.45);
    }
}

// تبديل أماكن الصور عشوائياً
function shuffleItems() {
    const container = document.getElementById("itemsContainer");
    const items = Array.from(container.children);
    items.sort(() => Math.random() - 0.5);
    items.forEach(item => container.appendChild(item));
}

// احتفالية ألوان عند الفوز
function launchConfetti() {
    const colors = ["#ff4d6d", "#ffb703", "#2ec4b6", "#8338ec", "#ffbe0b", "#06d6a0"];
    for (let i = 0; i < 40; i++) {
        const confetti = document.createElement("div");
        confetti.classList.add("confetti");
        confetti.style.left = Math.random() * 100 + "vw";
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDuration = (Math.random() * 2 + 2) + "s";
        document.body.appendChild(confetti);

        setTimeout(() => confetti.remove(), 4000);
    }
}

// إعادة اللعبة
function resetGame() {
    score = 0;
    lives = 3;
    document.getElementById("score").textContent = score;
    updateLivesDisplay();
    document.getElementById("message").textContent = "";

    const dropArea = document.getElementById("dropArea");
    dropArea.innerHTML = "<h3>🧺 Drop Fruits Here!</h3>";

    const items = document.querySelectorAll("#itemsContainer img");
    items.forEach(item => {
        item.classList.remove("used");
        item.setAttribute("draggable", "true");
    });

    shuffleItems();
}

// تبديل الأماكن أول ما الصفحة تفتح
shuffleItems();