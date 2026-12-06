import java.util.ArrayList;

// The main class: it controls teams, matches and the points table.
public class Tournament {

    private String name;
    private PointsRules rules;      // POLYMORPHISM: can hold Football, Cricket or Basketball rules
    private ArrayList<Team> teams = new ArrayList<Team>();
    private ArrayList<Match> matches = new ArrayList<Match>();
    private boolean fixturesDone = false;

    public Tournament(String name, PointsRules rules) {
        this.name = name;
        this.rules = rules;
        Match.resetCounter();
    }

    // Find a team by its name (returns null if not found)
    private Team findTeam(String teamName) {
        for (int i = 0; i < teams.size(); i++) {
            if (teams.get(i).getName().equalsIgnoreCase(teamName)) {
                return teams.get(i);
            }
        }
        return null;
    }

    public void addTeam(String teamName, String coachName) throws TournamentException {
        if (teamName.equals("") || coachName.equals("")) {
            throw new TournamentException("Please enter team name and coach name.");
        }
        if (fixturesDone) {
            throw new TournamentException("Fixtures are already made. You cannot add more teams.");
        }
        if (findTeam(teamName) != null) {
            throw new TournamentException("Team '" + teamName + "' already exists.");
        }
        teams.add(new Team(teamName, coachName));
    }

    public void addPlayer(String teamName, String playerName, int jersey, String position) throws TournamentException {
        Team team = findTeam(teamName);
        if (team == null) {
            throw new TournamentException("Please add a team first.");
        }
        if (playerName.equals("")) {
            throw new TournamentException("Please enter the player name.");
        }
        if (jersey < 1 || jersey > 99) {
            throw new TournamentException("Jersey number must be between 1 and 99.");
        }
        team.addPlayer(new Player(playerName, jersey, position), rules.getMaxPlayers());
    }

    public void removePlayer(String teamName, int jersey) throws TournamentException {
        Team team = findTeam(teamName);
        if (team == null) {
            throw new TournamentException("Team not found.");
        }
        team.removePlayer(jersey);
    }

    // Every team plays every other team once (two loops)
    public void makeFixtures() throws TournamentException {
        if (fixturesDone) {
            throw new TournamentException("Fixtures are already made.");
        }
        if (teams.size() < 2) {
            throw new TournamentException("Add at least 2 teams first.");
        }
        for (int i = 0; i < teams.size(); i++) {
            for (int j = i + 1; j < teams.size(); j++) {
                matches.add(new Match(teams.get(i), teams.get(j)));
            }
        }
        fixturesDone = true;
    }

    public void saveResult(int matchId, int score1, int score2) throws TournamentException {
        Match found = null;
        for (int i = 0; i < matches.size(); i++) {
            if (matches.get(i).getId() == matchId) {
                found = matches.get(i);
            }
        }
        if (found == null) {
            throw new TournamentException("Match not found.");
        }
        if (found.isPlayed()) {
            throw new TournamentException("Result of this match is already saved.");
        }
        if (score1 < 0 || score2 < 0) {
            throw new TournamentException("Score cannot be negative.");
        }
        if (score1 == score2 && !rules.isDrawAllowed()) {
            throw new TournamentException(rules.getSportName() + " match cannot be a draw.");
        }

        found.setResult(score1, score2);
        found.getTeam1().addResult(score1, score2, rules);
        found.getTeam2().addResult(score2, score1, rules);
    }

    // Returns teams sorted by points (highest first). Simple bubble sort.
    public ArrayList<Team> getPointsTable() {
        ArrayList<Team> table = new ArrayList<Team>(teams);
        for (int i = 0; i < table.size(); i++) {
            for (int j = 0; j < table.size() - 1 - i; j++) {
                Team a = table.get(j);
                Team b = table.get(j + 1);
                int diffA = a.getGoalsFor() - a.getGoalsAgainst();
                int diffB = b.getGoalsFor() - b.getGoalsAgainst();
                // swap if b is better: more points, or same points and better goal difference
                if (b.getPoints() > a.getPoints()
                        || (b.getPoints() == a.getPoints() && diffB > diffA)) {
                    table.set(j, b);
                    table.set(j + 1, a);
                }
            }
        }
        return table;
    }

    // Champion is known only when every match is finished
    public Team getChampion() {
        if (matches.size() == 0) {
            return null;
        }
        for (int i = 0; i < matches.size(); i++) {
            if (!matches.get(i).isPlayed()) {
                return null;
            }
        }
        return getPointsTable().get(0);
    }

    public String getName()                 { return name; }
    public PointsRules getRules()           { return rules; }
    public ArrayList<Team> getTeams()       { return teams; }
    public ArrayList<Match> getMatches()    { return matches; }
    public boolean isFixturesDone()         { return fixturesDone; }
}
