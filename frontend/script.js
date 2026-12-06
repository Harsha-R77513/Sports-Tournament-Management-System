// ====================================================================
//  script.js  -  the brain of the website
//  It sends data to the Java backend and shows the answer on the page.
// ====================================================================

// Address of the Java backend
const API = "http://localhost:8080/api";

// The latest data received from Java is stored here
let data = null;


// ---------- 1. TALK TO THE JAVA BACKEND ----------

// Sends information to Java.  path = which job (e.g. "/team"),  fields = the information
function sendToJava(path, fields, successMessage) {
  fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(fields)
  })
    .then(function (response) {
      return response.json();            // read the answer from Java
    })
    .then(function (answer) {
      document.getElementById("serverWarning").style.display = "none";
      if (answer.error) {
        showMessage(answer.error, false);     // Java sent an error message (our exception)
      } else {
        saveAction(path, fields);             // save it in the browser (local storage)
        data = answer;                        // save the new data
        localStorage.setItem("arenaxData", JSON.stringify(answer));
        showMessage(successMessage, true);
        showEverything();                     // refresh the page
      }
    })
    .catch(function () {
      document.getElementById("serverWarning").style.display = "block";
      showMessage("Cannot connect to the Java backend.", false);
    });
}

// Asks Java for the current data (used when the page opens)
function loadFromJava() {
  fetch(API + "/state")
    .then(function (response) { return response.json(); })
    .then(function (answer) {
      document.getElementById("serverWarning").style.display = "none";
      const savedActions = getSavedActions();

      if (!answer.active && savedActions.length > 0) {
        // Java was restarted and forgot everything, but the browser remembers.
        // So we send the saved actions to Java again.
        restoreToJava(savedActions, 0);
      } else {
        data = answer;
        localStorage.setItem("arenaxData", JSON.stringify(answer));
        showEverything();
      }
    })
    .catch(function () {
      // Java is not running: show the last saved data from the browser
      document.getElementById("serverWarning").style.display = "block";
      const old = localStorage.getItem("arenaxData");
      if (old !== null) {
        data = JSON.parse(old);
        showEverything();
        showMessage("Backend is off. Showing saved data.", false);
      }
    });
}


// ---------- LOCAL STORAGE (the browser's small notebook) ----------
// We keep a list of everything the user did (create tournament, add team, add player ...).
// If Java forgets, we repeat that list and everything comes back.

function getSavedActions() {
  const text = localStorage.getItem("arenaxActions");
  if (text === null) {
    return [];
  }
  return JSON.parse(text);
}

function saveAction(path, fields) {
  if (path === "/reset") {                        // Start Over: clear the notebook
    localStorage.removeItem("arenaxActions");
    localStorage.removeItem("arenaxData");
    return;
  }
  let list = getSavedActions();
  if (path === "/tournament") {                   // a new tournament starts a new list
    list = [];
  }
  list.push({ path: path, fields: fields });
  localStorage.setItem("arenaxActions", JSON.stringify(list));
}

// Sends the saved actions to Java one by one
function restoreToJava(list, index) {
  if (index >= list.length) {                     // all done: now ask Java for the data
    fetch(API + "/state")
      .then(function (response) { return response.json(); })
      .then(function (answer) {
        data = answer;
        localStorage.setItem("arenaxData", JSON.stringify(answer));
        showEverything();
        showMessage("Saved data restored!", true);
      });
    return;
  }
  fetch(API + list[index].path, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(list[index].fields)
  })
    .then(function () {
      restoreToJava(list, index + 1);             // next action
    });
}


// ---------- 2. BUTTON FUNCTIONS (called from index.html) ----------

function createTournament() {
  sendToJava("/tournament", {
    name: document.getElementById("tournamentName").value,
    sport: document.getElementById("sportChoice").value
  }, "Tournament created!");
}

function addTeam() {
  sendToJava("/team", {
    name: document.getElementById("teamName").value,
    coach: document.getElementById("coachName").value
  }, "Team added!");
  document.getElementById("teamName").value = "";
  document.getElementById("coachName").value = "";
}

function addPlayer() {
  sendToJava("/player", {
    team: document.getElementById("teamChoice").value,
    name: document.getElementById("playerName").value,
    jersey: document.getElementById("jerseyNumber").value,
    position: document.getElementById("position").value
  }, "Player added!");
}

// Remove a player (teamIndex and playerIndex tell us which one was clicked)
function removePlayer(teamIndex, playerIndex) {
  const team = data.teams[teamIndex];
  const player = team.players[playerIndex];
  if (confirm("Remove " + player.name + " from " + team.name + "?")) {
    sendToJava("/removeplayer", { team: team.name, jersey: player.jersey }, "Player removed!");
  }
}

function makeFixtures() {
  sendToJava("/fixtures", {}, "Fixtures generated!");
}

function saveResult(matchId) {
  sendToJava("/result", {
    matchId: matchId,
    score1: document.getElementById("score1_" + matchId).value,
    score2: document.getElementById("score2_" + matchId).value
  }, "Result saved!");
}

function resetAll() {
  if (confirm("Delete this tournament and start again?")) {
    sendToJava("/reset", {}, "Everything cleared.");
  }
}


// ---------- 3. SHOW DATA ON THE PAGE ----------

function showEverything() {
  showTournamentInfo();
  showTeams();
  showMatches();
  showPointsTable();
}

function showTournamentInfo() {
  let info = document.getElementById("tournamentInfo");
  if (data.active) {
    info.innerHTML = "Current tournament: <b>" + data.name + "</b> (" + data.sport + ")";
  } else {
    info.innerHTML = "No tournament created yet.";
  }
}

function showTeams() {
  const list = document.getElementById("teamList");
  const dropdown = document.getElementById("teamChoice");

  if (!data.active || data.teams.length === 0) {
    list.innerHTML = "<p class='empty'>No teams yet.</p>";
    dropdown.innerHTML = "";
    return;
  }

  let html = "";
  let options = "";
  for (let i = 0; i < data.teams.length; i++) {
    const team = data.teams[i];
    options = options + "<option>" + team.name + "</option>";

    html = html + "<div class='teamCard'>";
    html = html + "<h4>" + team.name + "</h4>";
    html = html + "<span>Coach: " + team.coach + "</span><br>";
    for (let k = 0; k < team.players.length; k++) {
      const p = team.players[k];
      html = html + "<span class='player'>#" + p.jersey + " " + p.name + " (" + p.position + ") ";
      html = html + "<button class='removeBtn' title='Remove player' onclick='removePlayer(" + i + "," + k + ")'>&#10005;</button></span>";
    }
    html = html + "</div>";
  }
  list.innerHTML = html;

  // keep the selected team in the dropdown after refresh
  const selected = dropdown.value;
  dropdown.innerHTML = options;
  if (selected !== "") {
    dropdown.value = selected;
  }
}

function showMatches() {
  const box = document.getElementById("matchList");

  if (!data.active || data.matches.length === 0) {
    box.innerHTML = "<p class='empty'>Fixtures will appear here after you click Generate Fixtures.</p>";
    return;
  }

  // remember scores that were typed but not saved yet
  const typed = {};
  const oldInputs = box.getElementsByTagName("input");
  for (let i = 0; i < oldInputs.length; i++) {
    typed[oldInputs[i].id] = oldInputs[i].value;
  }

  let html = "";
  for (let i = 0; i < data.matches.length; i++) {
    const m = data.matches[i];
    html = html + "<div class='match'>";
    html = html + "<span class='teamText' style='text-align:right'>" + m.team1 + "</span>";

    if (m.played) {
      html = html + "<span class='scoreText'>" + m.score1 + " - " + m.score2 + "</span>";
      html = html + "<span class='teamText'>" + m.team2 + "</span>";
    } else {
      html = html + "<input type='number' min='0' id='score1_" + m.id + "'>";
      html = html + "<span class='scoreText'>-</span>";
      html = html + "<input type='number' min='0' id='score2_" + m.id + "'>";
      html = html + "<span class='teamText'>" + m.team2 + "</span>";
      html = html + "<button onclick='saveResult(" + m.id + ")'>Save</button>";
    }
    html = html + "</div>";
  }
  box.innerHTML = html;

  // put back the typed scores
  for (const id in typed) {
    const field = document.getElementById(id);
    if (field) {
      field.value = typed[id];
    }
  }
}

function showPointsTable() {
  const box = document.getElementById("pointsTable");
  const champBox = document.getElementById("championBox");

  if (!data.active || data.table.length === 0) {
    box.innerHTML = "<p class='empty'>The points table will appear here.</p>";
    champBox.innerHTML = "";
    return;
  }

  if (data.champion) {
    champBox.innerHTML = "<div class='champion'>Champion: " + data.champion + "</div>";
  } else {
    champBox.innerHTML = "";
  }

  let html = "<table><tr><th class='left'>Team</th><th>P</th><th>W</th><th>D</th><th>L</th>";
  html = html + "<th>For</th><th>Against</th><th>Points</th></tr>";
  for (let i = 0; i < data.table.length; i++) {
    const t = data.table[i];
    html = html + "<tr>";
    html = html + "<td class='left'>" + (i + 1) + ". " + t.name + "</td>";
    html = html + "<td>" + t.played + "</td><td>" + t.won + "</td><td>" + t.drawn + "</td><td>" + t.lost + "</td>";
    html = html + "<td>" + t.goalsFor + "</td><td>" + t.goalsAgainst + "</td>";
    html = html + "<td class='pointsCell'>" + t.points + "</td>";
    html = html + "</tr>";
  }
  html = html + "</table>";
  box.innerHTML = html;
}

// Shows a small message at the bottom. good = true (purple) or false (red)
function showMessage(text, good) {
  const box = document.getElementById("message");
  box.innerText = text;
  box.className = good ? "good" : "bad";
  box.style.display = "block";
  setTimeout(function () { box.style.display = "none"; }, 3000);
}


// ---------- 4. WHEN THE PAGE OPENS ----------
alert("WELCOME TO ARENAX! START EXPLORING.");
loadFromJava();
