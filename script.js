
// ====================================================================
// ArenaX - Sports Tournament Management System
// Frontend JavaScript
// ====================================================================

// Java Backend API
const API = "http://localhost:8080/api";

// Current tournament data
let data = null;

// Prevent multiple simultaneous requests
let requestRunning = false;


// ====================================================================
// 1. MESSAGE DISPLAY
// ====================================================================

function showMessage(message, good) {
    const box = document.getElementById("message");

    box.innerText = message;
    box.className = good ? "good" : "bad";
    box.style.display = "block";

    clearTimeout(showMessage.timer);

    showMessage.timer = setTimeout(function () {
        box.style.display = "none";
    }, 3000);
}


// ====================================================================
// 2. BACKEND CONNECTION
// ====================================================================

async function apiRequest(path, fields = null) {

    const options = {};

    if (fields !== null) {
        options.method = "POST";

        options.headers = {
            "Content-Type": "application/x-www-form-urlencoded"
        };

        options.body = new URLSearchParams(fields);
    }

    const response = await fetch(API + path, options);

    if (!response.ok) {
        throw new Error("Server error: " + response.status);
    }

    const answer = await response.json();

    if (answer.error) {
        throw new Error(answer.error);
    }

    return answer;
}


// ====================================================================
// 3. LOCAL STORAGE
// ====================================================================

function getSavedActions() {

    try {
        return JSON.parse(
            localStorage.getItem("arenaxActions") || "[]"
        );
    } catch (error) {
        return [];
    }
}


function saveAction(path, fields) {

    if (path === "/reset") {
        localStorage.removeItem("arenaxActions");
        localStorage.removeItem("arenaxData");
        return;
    }

    let actions = getSavedActions();

    if (path === "/tournament") {
        actions = [];
    }

    actions.push({
        path: path,
        fields: fields
    });

    localStorage.setItem(
        "arenaxActions",
        JSON.stringify(actions)
    );
}


// ====================================================================
// 4. RESTORE SAVED DATA
// ====================================================================

async function restoreToJava(actions) {

    try {

        for (const action of actions) {

            await apiRequest(
                action.path,
                action.fields
            );
        }

        const answer = await apiRequest("/state");

        data = answer;

        localStorage.setItem(
            "arenaxData",
            JSON.stringify(answer)
        );

        showEverything();

        showMessage("Saved data restored!", true);

    } catch (error) {

        console.error("Restore error:", error);

        showMessage(
            "Could not restore saved data.",
            false
        );
    }
}


// ====================================================================
// 5. LOAD DATA WHEN WEBSITE OPENS
// ====================================================================

async function loadFromJava() {

    const warning = document.getElementById("serverWarning");

    try {

        const answer = await apiRequest("/state");

        warning.style.display = "none";

        const actions = getSavedActions();

        if (!answer.active && actions.length > 0) {

            await restoreToJava(actions);

        } else {

            data = answer;

            localStorage.setItem(
                "arenaxData",
                JSON.stringify(answer)
            );

            showEverything();
        }

    } catch (error) {

        console.error("Backend connection error:", error);

        warning.style.display = "block";

        const saved = localStorage.getItem("arenaxData");

        if (saved) {

            try {

                data = JSON.parse(saved);

                showEverything();

                showMessage(
                    "Backend offline. Showing saved data.",
                    false
                );

            } catch (storageError) {

                console.error("Saved data error:", storageError);

            }

        } else {

            showMessage(
                "Cannot connect to Java backend.",
                false
            );
        }
    }
}


// ====================================================================
// 6. SEND DATA TO JAVA
// ====================================================================

async function sendToJava(path, fields, successMessage) {

    if (requestRunning) {
        showMessage("Please wait for the current operation.", false);
        return;
    }

    requestRunning = true;

    try {

        const answer = await apiRequest(path, fields);

        saveAction(path, fields);

        data = answer;

        localStorage.setItem(
            "arenaxData",
            JSON.stringify(answer)
        );

        document.getElementById("serverWarning").style.display = "none";

        showEverything();

        showMessage(successMessage, true);

        return true;

    } catch (error) {

        console.error("Request error:", error);

        if (
            error.message.includes("Failed to fetch") ||
            error.message.includes("NetworkError")
        ) {

            document.getElementById("serverWarning").style.display = "block";

            showMessage(
                "Cannot connect to the Java backend.",
                false
            );

        } else {

            showMessage(error.message, false);
        }

        return false;

    } finally {

        requestRunning = false;
    }
}


// ====================================================================
// 7. CREATE TOURNAMENT
// ====================================================================

async function createTournament() {

    const name = document.getElementById("tournamentName").value.trim();

    const sport = document.getElementById("sportChoice").value;

    if (!name) {
        showMessage("Enter tournament name.", false);
        return;
    }

    const success = await sendToJava(
        "/tournament",
        {
            name: name,
            sport: sport
        },
        "Tournament created!"
    );

    if (success) {
        document.getElementById("tournamentName").value = "";
    }
}


// ====================================================================
// 8. ADD TEAM
// ====================================================================

async function addTeam() {

    const name = document.getElementById("teamName").value.trim();

    const coach = document.getElementById("coachName").value.trim();

    if (!name) {
        showMessage("Enter team name.", false);
        return;
    }

    const success = await sendToJava(
        "/team",
        {
            name: name,
            coach: coach
        },
        "Team added!"
    );

    if (success) {
        document.getElementById("teamName").value = "";
        document.getElementById("coachName").value = "";
    }
}


// ====================================================================
// 9. ADD PLAYER
// ====================================================================

async function addPlayer() {

    const team = document.getElementById("teamChoice").value;

    const name = document.getElementById("playerName").value.trim();

    const jersey = document.getElementById("jerseyNumber").value;

    const position = document.getElementById("position").value.trim();

    if (!team) {
        showMessage("Select a team.", false);
        return;
    }

    if (!name) {
        showMessage("Enter player name.", false);
        return;
    }

    const jerseyNumber = Number(jersey);

    if (
        !Number.isInteger(jerseyNumber) ||
        jerseyNumber < 1 ||
        jerseyNumber > 99
    ) {
        showMessage("Jersey number must be between 1 and 99.", false);
        return;
    }

    const success = await sendToJava(
        "/player",
        {
            team: team,
            name: name,
            jersey: jersey,
            position: position
        },
        "Player added!"
    );

    if (success) {
        document.getElementById("playerName").value = "";
        document.getElementById("jerseyNumber").value = "";
        document.getElementById("position").value = "";
    }
}


// ====================================================================
// 10. REMOVE PLAYER
// ====================================================================

async function removePlayer(teamIndex, playerIndex) {

    if (!data || !data.teams) return;

    const team = data.teams[teamIndex];

    if (!team || !team.players[playerIndex]) return;

    const player = team.players[playerIndex];

    if (
        confirm(
            "Remove " + player.name +
            " from " + team.name + "?"
        )
    ) {

        await sendToJava(
            "/removeplayer",
            {
                team: team.name,
                jersey: player.jersey
            },
            "Player removed!"
        );
    }
}


// ====================================================================
// 11. GENERATE FIXTURES
// ====================================================================

async function makeFixtures() {

    if (!data || !data.active) {
        showMessage("Create a tournament first.", false);
        return;
    }

    if (!data.teams || data.teams.length < 2) {
        showMessage("Add at least two teams.", false);
        return;
    }

    await sendToJava(
        "/fixtures",
        {},
        "Fixtures generated!"
    );
}


// ====================================================================
// 12. SAVE MATCH RESULT
// ====================================================================

async function saveResult(matchId) {

    const score1Field = document.getElementById("score1_" + matchId);

    const score2Field = document.getElementById("score2_" + matchId);

    if (!score1Field || !score2Field) return;

    const score1 = score1Field.value;

    const score2 = score2Field.value;

    if (score1 === "" || score2 === "") {
        showMessage("Enter both match scores.", false);
        return;
    }

    if (
        Number(score1) < 0 ||
        Number(score2) < 0 ||
        !Number.isInteger(Number(score1)) ||
        !Number.isInteger(Number(score2))
    ) {
        showMessage("Enter valid scores.", false);
        return;
    }

    await sendToJava(
        "/result",
        {
            matchId: matchId,
            score1: score1,
            score2: score2
        },
        "Result saved!"
    );
}


// ====================================================================
// 13. RESET TOURNAMENT
// ====================================================================

async function resetAll() {

    if (
        confirm("Delete this tournament and start again?")
    ) {

        await sendToJava(
            "/reset",
            {},
            "Everything cleared."
        );
    }
}


// ====================================================================
// 14. DISPLAY ALL DATA
// ====================================================================

function showEverything() {

    if (!data) return;

    showTournamentInfo();

    showTeams();

    showMatches();

    showPointsTable();
}


// ====================================================================
// 15. DISPLAY TOURNAMENT INFORMATION
// ====================================================================

function showTournamentInfo() {

    const info = document.getElementById("tournamentInfo");

    if (data.active) {

        info.innerHTML =
            "Current tournament: <b>" +
            escapeHTML(data.name) +
            "</b> (" +
            escapeHTML(data.sport) +
            ")";

    } else {

        info.innerHTML = "No tournament created yet.";
    }
}


// ====================================================================
// 16. HTML SAFETY
// ====================================================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function (character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


// ====================================================================
// 17. DISPLAY TEAMS AND PLAYERS
// ====================================================================

function showTeams() {

    const list = document.getElementById("teamList");

    const dropdown = document.getElementById("teamChoice");

    if (!data.active || !data.teams || data.teams.length === 0) {

        list.innerHTML = "<p class='empty'>No teams yet.</p>";

        dropdown.innerHTML = "<option value=''>Select Team</option>";

        return;
    }

    let html = "";

    let options = "<option value=''>Select Team</option>";

    for (let i = 0; i < data.teams.length; i++) {

        const team = data.teams[i];

        options +=
            "<option value='" + escapeHTML(team.name) + "'>" +
            escapeHTML(team.name) +
            "</option>";

        html += "<div class='teamCard'>";

        html += "<h4>" + escapeHTML(team.name) + "</h4>";

        html += "<span>Coach: " + escapeHTML(team.coach) + "</span><br>";

        for (let k = 0; k < team.players.length; k++) {

            const player = team.players[k];

            html += "<span class='player'>";

            html += "#" + escapeHTML(player.jersey) + " ";

            html += escapeHTML(player.name);

            html += " (" + escapeHTML(player.position) + ") ";

            html +=
                "<button class='removeBtn' " +
                "title='Remove player' " +
                "onclick='removePlayer(" + i + "," + k + ")'>" +
                "&#10005;</button>";

            html += "</span>";
        }

        html += "</div>";
    }

    const selected = dropdown.value;

    list.innerHTML = html;

    dropdown.innerHTML = options;

    if (selected) {
        dropdown.value = selected;
    }
}


// ====================================================================
// 18. DISPLAY FIXTURES AND RESULTS
// ====================================================================

function showMatches() {

    const box = document.getElementById("matchList");

    if (!data.active || !data.matches || data.matches.length === 0) {

        box.innerHTML =
            "<p class='empty'>" +
            "Fixtures will appear here after you click Generate Fixtures." +
            "</p>";

        return;
    }

    const typed = {};

    const oldInputs = box.getElementsByTagName("input");

    for (let i = 0; i < oldInputs.length; i++) {

        typed[oldInputs[i].id] = oldInputs[i].value;
    }

    let html = "";

    for (let i = 0; i < data.matches.length; i++) {

        const match = data.matches[i];

        html += "<div class='match'>";

        html +=
            "<span class='teamText' style='text-align:right'>" +
            escapeHTML(match.team1) +
            "</span>";

        if (match.played) {

            html +=
                "<span class='scoreText'>" +
                escapeHTML(match.score1) +
                " - " +
                escapeHTML(match.score2) +
                "</span>";

            html +=
                "<span class='teamText'>" +
                escapeHTML(match.team2) +
                "</span>";

        } else {

            html +=
                "<input type='number' min='0' id='score1_" +
                Number(match.id) +
                "'>";

            html += "<span class='scoreText'>-</span>";

            html +=
                "<input type='number' min='0' id='score2_" +
                Number(match.id) +
                "'>";

            html +=
                "<span class='teamText'>" +
                escapeHTML(match.team2) +
                "</span>";

            html +=
                "<button onclick='saveResult(" +
                Number(match.id) +
                ")'>Save</button>";
        }

        html += "</div>";
    }

    box.innerHTML = html;

    for (const id in typed) {

        const field = document.getElementById(id);

        if (field) {
            field.value = typed[id];
        }
    }
}


// ====================================================================
// 19. DISPLAY POINTS TABLE
// ====================================================================

function showPointsTable() {

    const box = document.getElementById("pointsTable");

    const champBox = document.getElementById("championBox");

    if (!data.active || !data.table || data.table.length === 0) {

        box.innerHTML =
            "<p class='empty'>The points table will appear here.</p>";

        champBox.innerHTML = "";

        return;
    }

    if (data.champion) {

        champBox.innerHTML =
            "<div class='champion'>Champion: " +
            escapeHTML(data.champion) +
            "</div>";

    } else {

        champBox.innerHTML = "";
    }

    let html =
        "<table>" +
        "<tr>" +
        "<th class='left'>Team</th>" +
        "<th>P</th>" +
        "<th>W</th>" +
        "<th>D</th>" +
        "<th>L</th>" +
        "<th>For</th>" +
        "<th>Against</th>" +
        "<th>Points</th>" +
        "</tr>";

    for (let i = 0; i < data.table.length; i++) {

        const team = data.table[i];

        html += "<tr>";

        html +=
            "<td class='left'>" +
            (i + 1) +
            ". " +
            escapeHTML(team.name) +
            "</td>";

        html += "<td>" + escapeHTML(team.played) + "</td>";

        html += "<td>" + escapeHTML(team.won) + "</td>";

        html += "<td>" + escapeHTML(team.drawn) + "</td>";

        html += "<td>" + escapeHTML(team.lost) + "</td>";

        html += "<td>" + escapeHTML(team.goalsFor) + "</td>";

        html += "<td>" + escapeHTML(team.goalsAgainst) + "</td>";

        html +=
            "<td class='pointsCell'>" +
            escapeHTML(team.points) +
            "</td>";

        html += "</tr>";
    }

    html += "</table>";

    box.innerHTML = html;
}


// ====================================================================
// 20. START WEBSITE
// ====================================================================

document.addEventListener("DOMContentLoaded", function () {

    alert("WELCOME TO ARENAX! START EXPLORING.");

    loadFromJava();

});
