// Variables
let sparks = {
    isabela: false,
    luisa: false,
    dolores: false,
    camilo: false,
};

let currentRoom = "";
let timeLeft = 35;
let timerInterval = null;
let soundEnabled = true;

// Room Music Files
let roomSongs = {
    isabela: "music/isabela.mp3",
    luisa: "music/luisa.mp3",
    dolores: "music/dolores.mp3",
    camilo: "music/camilo.mp3",
    candle: "music/candle.mp3"
};

let currentMusic = new Audio();
currentMusic.loop = true;
currentMusic.volume = 0.4;

function playRoomMusic(songKey) {
    stopRoomMusic();
    if (!soundEnabled) return;
    if (roomSongs[songKey]) {
        currentMusic.src = roomSongs[songKey];
        currentMusic.play().catch(function (){
            // Browser waits for interaction
        });
    }
}


function stopRoomMusic() {
    currentMusic.pause();
    currentMusic.currentTime = 0;
}

//Simple beep sound
let audioCtx = null;

function playBeep(freq, length) {
    if (!soundEnabled) return;
    if (!audioCtx) {
        let AudioContextClass = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContextClass();
    }
    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();
    osc.frequency.value = 0.1;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + length);
}

// Screen Switching
function showScreen(screenId) {
    clearInterval(timerInterval);
    stopRoomMusic();

    let screens = document.querySelectorAll(".screen");
    for (let i = 0; i < screens.length; i++) {
        screens[i].classList.remove("active");
    }
    document.getElementById(screenId).classList.add("active");

    let topBar = document.getElementById("top-bar");
    if (screenId === "title-screen") {
        topBar.classList.add("hidden");
    } else {
        topBar.classList.remove("hidden");
    }

    if (screenId === "hub-screen") {
        updateHub();
    }
}

function countSparks() {
    let total = 0;
    if (sparks.isabela) total++;
    if (sparks.luisa) total++;
    if (sparks.dolores) total++;
    if (sparks.camilo) total++;
    return total;
}

function updateHub() {
    let total = countSparks();
    document.getElementById("spark-display").textContent = "Sparks:" + total + " / 4";

    let rooms = ["isabela", "luisa", "dolores", "camilo"];
    for (let i = 0; i < rooms.length; i++) {
        let r = rooms[i];
        let card = document.getElementById("room-card-" + r);
        let tag = document.getElementById("tag-" + r);

        if (sparks[r]) {
            card.classList.add("won");
            tag.textContent = "Spark Won!";
        } else {
            card.classList.remove("won");
            if (r === "camilo") {
                tag.textContent = "Bonus Room";
            } else {
                tag.textContent = "No spark yet";
            }
        }
    }

    let candleBtn = document.getElementById("candle-room-btn");
    if (total >= 4) {
        candleBtn.disabled = false;
        candleBtn.textContent = "Open Candle Room (Ready!)";
    } else {
        candleBtn.disabled = true;
        candleBtn.textContent = "Candle Room (Need " + total + "/4 Sparks)";
    }
}

function startRoom(roomName) {
    currentRoom = roomName;
    showScreen("game-screen");
    playRoomMusic(roomName);
    document.getElementById("result-box").classList.add("hidden");

    let paceSelect = document.getElementById("pace-select");
    timeLeft = parseInt(paceSelect.value, 10);
    document.getElementById("timer-num").textContent = timeLeft;

    timerInterval = setInterval(function () {
        timeLeft--;
        document.getElementById("timer-num").textContent = timeLeft;
        if (timeLeft <= 0) {
            finishRound(false, "Time is up! You can try again if you'd like!");
        }
    }, 1000);

    if (roomName === "isabela") {
        setupIsabelaGame();
    } else if (roomName === "luisa") {
        setupLuisaGame();
    } else if (roomName === "dolores") {
        setupDoloresGame();
    } else if (roomName === "camilo") {
        setupCamiloGame();
    }
}

function finishRound(didWin, message) {
    clearInterval(timerInterval);
    let resultBox = document.getElementById("result-box");
    let resultMsg = document.getElementById("result-msg");
    resultBox.classList.remove("hidden");

    if (didWin) {
        playBeep(650, 0.25);
        sparks[currentRoom] = true;
    } else {
        playBeep(220, 0.25);
    }
    resultMsg.textContent = message;
}

// 1. Isabela
function setupIsabelaGame() {
    document.getElementById("room-title").textContent = "Isabela's Garden";
    let help = document.getElementById("room-help");
    let area = document.getElementById("game-area");
    area.innerHTML = "";

    let flowerChoices = ["🌷", "🌸", "🌺", "🌼", "🌹"];
    let answerGrid = ["", "", "", "", "", "", "", "", "", "", "", ""];

    let placed = 0;
    while (placed < 5) {
        let spot = Math.floor(Math.random() * 12);
        if (answerGrid[spot] === "") {
            answerGrid[spot] = flowerChoices[placed];
            placed++;
        }
    }

    let playerGrid = ["", "", "", "", "", "", "", "", "", "", "", ""];
    let currentFlower = flowerChoices[0];
    let canClick = false;

    help.textContent = "Look at the flowers for 4 secs and remember their spots!";

    let gridDiv = document.createElement("div");
    gridDiv.className = "grid-box";

    for (let i = 0; i < 12; i++) {
        let cell = document.createElement("div");
        cell.className = "cell";
        cell.textContent = answerGrid[i];
        cell.addEventListener("click", function () {
            if (!canClick) return;
            playBeep(500, 0.06);
            if (playerGrid[i] === currentFlower) {
                playerGrid[i] = "";
                cell.textContent = "";
            } else {
                playerGrid[i] = currentFlower;
                cell.textContent = currentFlower;
            }
        });
        gridDiv.appendChild(cell);
    }

    area.appendChild(gridDiv);

    setTimeout(function () {
        if (currentRoom !== "isabela") return;
        canClick = true;
        help.textContent = "Choose a flower and click the spots to match the garden!";

        let cells = gridDiv.querySelectorAll(".cell");
        for (let i = 0; i < cells.length; i++) {
            cells[i].textContent = "";
        }

        let flowerRow = document.createElement("div");
        flowerRow.className = "button-row";

        for (let i = 0; i < flowerChoices.length; i++) {
            let fBtn = document.createElement("button");
            fBtn.className = "btn small-btn";
            fBtn.textContent = flowerChoices[i];
            fBtn.addEventListener("click", function () {
                currentFlower = flowerChoices[i];
            });
            flowerRow.appendChild(fBtn);
        }

        let checkBtn = document.createElement("button");
        checkBtn.className = "btn main-btn small-btn";
        checkBtn.textContent = "Check Garden";
        checkBtn.addEventListener("click", function () {
            let same = true;
            for (let i = 0; i < 12; i++) {
                if (playerGrid[i] !== answerGrid[i]) {
                    same = false;
                }
            }
            if (same) {
                finishRound(true, "Great Memory! You've obtained Isabela's spark!");
            } else {
                finishRound(false, "Some flowers were in different spots. Try again!");
            }
        });

        area.appendChild(flowerRow);
        area.appendChild(checkBtn);
    }, 4000);
}