// One match between two teams.
public class Match {

    private static int counter = 0;   // STATIC: shared by all matches, gives each match a new number

    private int id;
    private Team team1;
    private Team team2;
    private int score1;
    private int score2;
    private boolean played = false;

    public Match(Team team1, Team team2) {
        counter++;
        this.id = counter;
        this.team1 = team1;
        this.team2 = team2;
    }

    public void setResult(int score1, int score2) {
        this.score1 = score1;
        this.score2 = score2;
        this.played = true;
    }

    public int getId()        { return id; }
    public Team getTeam1()    { return team1; }
    public Team getTeam2()    { return team2; }
    public int getScore1()    { return score1; }
    public int getScore2()    { return score2; }
    public boolean isPlayed() { return played; }

    public static void resetCounter() { counter = 0; }
}
