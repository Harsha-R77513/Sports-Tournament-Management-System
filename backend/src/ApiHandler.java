import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import java.io.IOException;
import java.io.OutputStream;
import java.net.URLDecoder;
import java.util.ArrayList;
import java.util.HashMap;

// Receives requests from the website, uses the Tournament object, and sends back the answer.
// The answer is written in JSON (a text format that JavaScript can read easily).
public class ApiHandler implements HttpHandler {

    // The one tournament that is currently running (kept in memory)
    private Tournament tournament = null;

    public void handle(HttpExchange exchange) throws IOException {
        // Allow the website (other folder / other port) to talk to this server
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");

        String path = exchange.getRequestURI().getPath();
        String body = new String(exchange.getRequestBody().readAllBytes(), "UTF-8");
        HashMap<String, String> data = readForm(body);

        try {
            if (path.equals("/api/tournament")) {
                createTournament(data.get("name"), data.get("sport"));

            } else if (path.equals("/api/team")) {
                needTournament().addTeam(data.get("name"), data.get("coach"));

            } else if (path.equals("/api/player")) {
                int jersey = Integer.parseInt(data.get("jersey"));
                needTournament().addPlayer(data.get("team"), data.get("name"), jersey, data.get("position"));

            } else if (path.equals("/api/removeplayer")) {
                int jersey = Integer.parseInt(data.get("jersey"));
                needTournament().removePlayer(data.get("team"), jersey);

            } else if (path.equals("/api/fixtures")) {
                needTournament().makeFixtures();

            } else if (path.equals("/api/result")) {
                int id = Integer.parseInt(data.get("matchId"));
                int s1 = Integer.parseInt(data.get("score1"));
                int s2 = Integer.parseInt(data.get("score2"));
                needTournament().saveResult(id, s1, s2);

            } else if (path.equals("/api/reset")) {
                tournament = null;
            }
            // (for /api/state nothing to change, we just send the data back)

            send(exchange, 200, makeJson());

        } catch (TournamentException e) {
            // OUR exception: show its message on the website
            send(exchange, 400, "{\"error\":" + text(e.getMessage()) + "}");
        } catch (NumberFormatException e) {
            send(exchange, 400, "{\"error\":\"Please type a valid number.\"}");
        } catch (Exception e) {
            send(exchange, 400, "{\"error\":\"Please fill in all the fields.\"}");
        }
    }

    private void createTournament(String name, String sport) throws TournamentException {
        PointsRules rules;
        // POLYMORPHISM: "rules" can point to any class that implements PointsRules
        if (sport.equals("Football")) {
            rules = new FootballRules();
        } else if (sport.equals("Cricket")) {
            rules = new CricketRules();
        } else if (sport.equals("Basketball")) {
            rules = new BasketballRules();
        } else {
            throw new TournamentException("Please choose a sport.");
        }
        if (name == null || name.trim().equals("")) {
            name = sport + " Tournament";
        }
        tournament = new Tournament(name.trim(), rules);
    }

    private Tournament needTournament() throws TournamentException {
        if (tournament == null) {
            throw new TournamentException("Please create a tournament first.");
        }
        return tournament;
    }

    // Turns the tournament objects into JSON text for the website
    private String makeJson() {
        if (tournament == null) {
            return "{\"active\":false}";
        }
        String json = "{\"active\":true";
        json = json + ",\"name\":" + text(tournament.getName());
        json = json + ",\"sport\":" + text(tournament.getRules().getSportName());
        json = json + ",\"fixturesDone\":" + tournament.isFixturesDone();

        Team champion = tournament.getChampion();
        if (champion == null) {
            json = json + ",\"champion\":null";
        } else {
            json = json + ",\"champion\":" + text(champion.getName());
        }

        // teams and their players
        json = json + ",\"teams\":[";
        ArrayList<Team> teams = tournament.getTeams();
        for (int i = 0; i < teams.size(); i++) {
            Team t = teams.get(i);
            if (i > 0) json = json + ",";
            json = json + "{\"name\":" + text(t.getName()) + ",\"coach\":" + text(t.getCoach().getName()) + ",\"players\":[";
            ArrayList<Player> players = t.getPlayers();
            for (int k = 0; k < players.size(); k++) {
                Player p = players.get(k);
                if (k > 0) json = json + ",";
                json = json + "{\"name\":" + text(p.getName()) + ",\"jersey\":" + p.getJerseyNumber()
                        + ",\"position\":" + text(p.getPosition()) + "}";
            }
            json = json + "]}";
        }
        json = json + "]";

        // matches
        json = json + ",\"matches\":[";
        ArrayList<Match> matches = tournament.getMatches();
        for (int i = 0; i < matches.size(); i++) {
            Match m = matches.get(i);
            if (i > 0) json = json + ",";
            json = json + "{\"id\":" + m.getId() + ",\"team1\":" + text(m.getTeam1().getName())
                    + ",\"team2\":" + text(m.getTeam2().getName()) + ",\"played\":" + m.isPlayed()
                    + ",\"score1\":" + m.getScore1() + ",\"score2\":" + m.getScore2() + "}";
        }
        json = json + "]";

        // points table
        json = json + ",\"table\":[";
        ArrayList<Team> table = tournament.getPointsTable();
        for (int i = 0; i < table.size(); i++) {
            Team t = table.get(i);
            if (i > 0) json = json + ",";
            json = json + "{\"name\":" + text(t.getName()) + ",\"played\":" + t.getPlayed() + ",\"won\":" + t.getWon()
                    + ",\"drawn\":" + t.getDrawn() + ",\"lost\":" + t.getLost() + ",\"goalsFor\":" + t.getGoalsFor()
                    + ",\"goalsAgainst\":" + t.getGoalsAgainst() + ",\"points\":" + t.getPoints() + "}";
        }
        json = json + "]}";
        return json;
    }

    // puts text inside quotes so it is valid JSON
    private String text(String s) {
        s = s.replace("\\", "\\\\");
        s = s.replace("\"", "\\\"");
        return "\"" + s + "\"";
    }

    // reads "name=Tigers&coach=Ravi" into a map: name -> Tigers, coach -> Ravi
    private HashMap<String, String> readForm(String body) throws IOException {
        HashMap<String, String> map = new HashMap<String, String>();
        if (body.length() == 0) return map;
        String[] pairs = body.split("&");
        for (int i = 0; i < pairs.length; i++) {
            String[] parts = pairs[i].split("=", 2);
            String key = URLDecoder.decode(parts[0], "UTF-8");
            String value = "";
            if (parts.length > 1) value = URLDecoder.decode(parts[1], "UTF-8");
            map.put(key, value.trim());
        }
        return map;
    }

    private void send(HttpExchange exchange, int code, String json) throws IOException {
        byte[] bytes = json.getBytes("UTF-8");
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.sendResponseHeaders(code, bytes.length);
        OutputStream out = exchange.getResponseBody();
        out.write(bytes);
        out.close();
    }
}
