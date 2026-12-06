import java.util.ArrayList;

// A Team HAS a Coach and HAS many Players (this is called composition).
public class Team {

    private String name;
    private Coach coach;
    private ArrayList<Player> players = new ArrayList<Player>();

    // match record
    private int played = 0;
    private int won = 0;
    private int drawn = 0;
    private int lost = 0;
    private int goalsFor = 0;
    private int goalsAgainst = 0;
    private int points = 0;

    public Team(String name, String coachName) {
        this.name = name;
        this.coach = new Coach(coachName);   // creating an object of Coach
    }

    // Adds a player. Throws our own exception if something is wrong.
    public void addPlayer(Player newPlayer, int maxPlayers) throws TournamentException {
        if (players.size() >= maxPlayers) {
            throw new TournamentException("Team is full. Maximum " + maxPlayers + " players.");
        }
        for (int i = 0; i < players.size(); i++) {
            if (players.get(i).getJerseyNumber() == newPlayer.getJerseyNumber()) {
                throw new TournamentException("Jersey number " + newPlayer.getJerseyNumber() + " is already taken.");
            }
        }
        players.add(newPlayer);
    }

    // Removes a player using the jersey number.
    // Throws our own exception if there is no such player.
    public void removePlayer(int jerseyNumber) throws TournamentException {
        for (int i = 0; i < players.size(); i++) {
            if (players.get(i).getJerseyNumber() == jerseyNumber) {
                players.remove(i);
                return;
            }
        }
        throw new TournamentException("Player with jersey number " + jerseyNumber + " was not found.");
    }

    // Called after every match to update this team's record.
    // POLYMORPHISM: "rules" can be Football, Cricket or Basketball rules.
    // The same line of code gives different points for each sport.
    public void addResult(int scored, int conceded, PointsRules rules) {
        played++;
        goalsFor = goalsFor + scored;
        goalsAgainst = goalsAgainst + conceded;

        if (scored > conceded) {
            won++;
            points = points + rules.getWinPoints();
        } else if (scored == conceded) {
            drawn++;
            points = points + rules.getDrawPoints();
        } else {
            lost++;
        }
    }

    public String getName()          { return name; }
    public Coach getCoach()          { return coach; }
    public ArrayList<Player> getPlayers() { return players; }
    public int getPlayed()           { return played; }
    public int getWon()              { return won; }
    public int getDrawn()            { return drawn; }
    public int getLost()             { return lost; }
    public int getGoalsFor()         { return goalsFor; }
    public int getGoalsAgainst()     { return goalsAgainst; }
    public int getPoints()           { return points; }
}
