// Football rules: win = 3 points, draw = 1 point
public class FootballRules implements PointsRules {

    public String getSportName()   { return "Football"; }
    public int getWinPoints()      { return 3; }
    public int getDrawPoints()     { return 1; }
    public boolean isDrawAllowed() { return true; }
    public int getMaxPlayers()     { return 25; }
}
