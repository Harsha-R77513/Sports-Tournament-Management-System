// Cricket rules: win = 2 points, tie = 1 point
public class CricketRules implements PointsRules {

    public String getSportName()   { return "Cricket"; }
    public int getWinPoints()      { return 2; }
    public int getDrawPoints()     { return 1; }
    public boolean isDrawAllowed() { return true; }
    public int getMaxPlayers()     { return 15; }
}
