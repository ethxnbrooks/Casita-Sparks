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
    osc.frequency.value = freq;
    gain.gain.value = 0.1;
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

// Imported from Notepad


// 2. Luisa: Move stone block onto 3 gaps
function setupLuisaGame() {
  document.getElementById("room-title").textContent = " Luisa's Town";
  document.getElementById("room-help").textContent =
    "Use arrow keys or buttons to move onto all 3 gaps.";
  let area = document.getElementById("game-area");
  area.innerHTML = "";

  let playerPos = 4;
  let gaps = [0, 2, 7];
  let fixedGaps = [];

  let gridDiv = document.createElement("div");
  gridDiv.className = "grid-box";

  for (let i = 0; i < 9; i++) {
    let cell = document.createElement("div");
    cell.className = "cell";
    gridDiv.appendChild(cell);
  }

  function drawLuisaBoard() {
    let cells = gridDiv.querySelectorAll(".cell");
    for (let i = 0; i < 9; i++) {
      cells[i].className = "cell";
      cells[i].textContent = "";

      if (fixedGaps.indexOf(i) !== -1) {
        cells[i].classList.add("fixed");
        cells[i].textContent = "Done";
      } else if (gaps.indexOf(i) !== -1) {
        cells[i].classList.add("gap");
        cells[i].textContent = "Gap";
      }

      if (i === playerPos) {
        cells[i].textContent = "Wall";
      }
    }
  }

  function moveBlock(direction) {
    let row = Math.floor(playerPos / 3);
    let col = playerPos % 3;

    if (direction === "up" && row > 0) playerPos -= 3;
    if (direction === "down" && row < 2) playerPos += 3;
    if (direction === "left" && col > 0) playerPos -= 1;
    if (direction === "right" && col < 2) playerPos += 1;

    playBeep(350, 0.05);

    if (gaps.indexOf(playerPos) !== -1 && fixedGaps.indexOf(playerPos) === -1) {
      fixedGaps.push(playerPos);
      playBeep(560, 0.1);
    }

    drawLuisaBoard();

    if (fixedGaps.length === gaps.length) {
      finishRound(true, "Town fixed! You got Luisa's spark!");
    }
  }

  let controls = document.createElement("div");
  controls.className = "button-row";

  let dirs = [
    ["Up", "up"],
    ["Left", "left"],
    ["Down", "down"],
    ["Right", "right"]
  ];

  for (let i = 0; i < dirs.length; i++) {
    let btn = document.createElement("button");
    btn.className = "btn small-btn";
    btn.textContent = dirs[i][0];
    btn.addEventListener("click", function () {
      moveBlock(dirs[i][1]);
    });
    controls.appendChild(btn);
  }

  document.onkeydown = function (event) {
    if (currentRoom !== "luisa") return;
    if (event.key === "ArrowUp") moveBlock("up");
    if (event.key === "ArrowDown") moveBlock("down");
    if (event.key === "ArrowLeft") moveBlock("left");
    if (event.key === "ArrowRight") moveBlock("right");
  };

  area.appendChild(gridDiv);
  area.appendChild(controls);
  drawLuisaBoard();
}

// 3. Dolores: Gossip Hunt
function setupDoloresGame() {
  document.getElementById("room-title").textContent = "👂 Dolores's Window";
  document.getElementById("room-help").textContent =
    "Read the clue and click the person who likes you!";
  let area = document.getElementById("game-area");
  area.innerHTML = "";

  let clueBox = document.createElement("div");
  clueBox.className = "clue-card";
  clueBox.textContent =
    'Clue: "The person who likes you wears a hat, has tea, and does NOT wear red."';

  let people = [
    { name: "Mateo", info: " Hat •  Tea •  Blue shirt", isMatch: true },
    { name: "Sofia", info: " Hat •  Tea •  Red dress", isMatch: false },
    { name: "Lucas", info: " Cap •  Coffee •  Blue shirt", isMatch: false }
  ];

  let btnRow = document.createElement("div");
  btnRow.className = "button-row";

  for (let i = 0; i < people.length; i++) {
    let p = people[i];
    let pBtn = document.createElement("button");
    pBtn.className = "btn";
    pBtn.innerHTML = p.name + "<br><small>" + p.info + "</small>";
    pBtn.addEventListener("click", function () {
      if (p.isMatch) {
        finishRound(true, "You heard right! " + p.name + " likes you. Spark earned!");
      } else {
        finishRound(false, p.name + " does not match the clue. Try again!");
      }
    });
    btnRow.appendChild(pBtn);
  }

  area.appendChild(clueBox);
  area.appendChild(btnRow);
}

// 4. Camilo: Camouflage bonus room
function setupCamiloGame() {
  document.getElementById("room-title").textContent = " Camilo's Plaza";
  document.getElementById("room-help").textContent =
    "Match your disguise to the crowd 3 times when Mirabel looks!";
  let area = document.getElementById("game-area");
  area.innerHTML = "";

  let actions = [" Dancing", " Carrying Fruit", " Playing Horn"];
  let crowdAction = actions[0];
  let myAction = actions[1];
  let mirabelWatching = false;
  let safeCount = 0;

  let banner = document.createElement("div");
  banner.className = "status-banner safe-banner";
  banner.textContent = "Mirabel is not looking yet...";

  let crowdText = document.createElement("div");
  crowdText.className = "clue-card";
  crowdText.textContent = "Crowd is: " + crowdAction;

  let myText = document.createElement("p");
  myText.textContent = "Your disguise: " + myAction + " | Safe checks: 0 / 3";

  let choiceRow = document.createElement("div");
  choiceRow.className = "button-row";

  for (let i = 0; i < actions.length; i++) {
    let act = actions[i];
    let btn = document.createElement("button");
    btn.className = "btn small-btn";
    btn.textContent = act;
    btn.addEventListener("click", function () {
      myAction = act;
      playBeep(460, 0.05);
      myText.textContent =
        "Your disguise: " + myAction + " | Safe checks: " + safeCount + " / 3";
    });
    choiceRow.appendChild(btn);
  }

  let checkTimer = setInterval(function () {
    if (currentRoom !== "camilo") {
      clearInterval(checkTimer);
      return;
    }

    mirabelWatching = !mirabelWatching;

    if (mirabelWatching) {
      banner.className = "status-banner danger-banner";
      banner.textContent = "Mirabel is looking!";

      if (myAction === crowdAction) {
        safeCount++;
        playBeep(620, 0.1);
        myText.textContent =
          "Your disguise: " + myAction + " | Safe checks: " + safeCount + " / 3";
        if (safeCount >= 3) {
          clearInterval(checkTimer);
          finishRound(true, "Awesome disguise! You earned Camilo's bonus spark!");
        }
      } else {
        clearInterval(checkTimer);
        finishRound(false, "Mirabel spotted you! Match the crowd next time.");
      }
    } else {
      banner.className = "status-banner safe-banner";
      banner.textContent = "Mirabel looked away! Pick a disguise to match the crowd.";
      let randomIndex = Math.floor(Math.random() * actions.length);
      crowdAction = actions[randomIndex];
      crowdText.textContent = "Crowd is: " + crowdAction;
    }
  }, 2600);

  area.appendChild(banner);
  area.appendChild(crowdText);
  area.appendChild(myText);
  area.appendChild(choiceRow);
}

function setupCandleRoom() {
    let flame = document.getElementById("candle-flame");
    let status = document.getElementById("candle-status");
    let kindleBtn = document.getElementById("kindle-btn");
    let litCount = 0;

    flame.textContent = "🕯️";
    status.textContent = "The candle is flickering! Click Kindle to brighten it.";

    kindleBtn.onclick = function () {
        litCount++;
        playBeep(520 + litCount * 90, 0.12);

        if (litCount === 1) {
            flame.textContent = "✨🕯️✨";
            status.textContent = "A warm glow returns to the Casita!";
        } else if (litCount === 2) {
            flame.textContent = "🌟🕯️🌟";
            status.textContent = "The family gifts shine brighter than ever!";
        } else {
            flame.textContent = "🔥✨🌟";
            status.textContent = "The miracle burns bright—the Casita is saved!";
        }
    };
}
// Button clicks
document.getElementById("start-btn").addEventListener("click", function () {
  playBeep(520, 0.1);
  showScreen("hub-screen");
});

document.getElementById("back-hub-btn").addEventListener("click", function () {
  showScreen("hub-screen");
});

document.getElementById("reset-btn").addEventListener("click", function () {
  sparks = {
    isabela: false,
    luisa: false,
    dolores: false,
    camilo: false
  };
  updateHub();
});

document.getElementById("hub-btn").addEventListener("click", function () {
  showScreen("hub-screen");
});

document.getElementById("retry-btn").addEventListener("click", function () {
  startRoom(currentRoom);
});

document.getElementById("sound-btn").addEventListener("click", function () {
  soundEnabled = !soundEnabled;
  if (soundEnabled) {
    this.textContent = "Sound: ON";
  } else {
    this.textContent = "Sound: OFF";
    stopRoomMusic();
  }
});

let roomButtons = document.querySelectorAll(".play-room-btn");
for (let i = 0; i < roomButtons.length; i++) {
  roomButtons[i].addEventListener("click", function () {
    playBeep(440, 0.08);
    let chosenRoom = this.getAttribute("data-room");
    startRoom(chosenRoom);
  });
}

document.getElementById("candle-room-btn").addEventListener("click", function () {
  document.getElementById("finale-spark-count").textContent = countSparks();
  playBeep(750, 0.3);
  showScreen("finale-screen");
  setupCandleRoom();
  playRoomMusic("candle");
});

document.getElementById("restart-btn").addEventListener("click", function () {
  sparks = {
    isabela: false,
    luisa: false,
    dolores: false,
    camilo: false
  };
  showScreen("title-screen");
});