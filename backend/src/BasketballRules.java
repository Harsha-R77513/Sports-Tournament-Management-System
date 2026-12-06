// Basketball rules: win = 2 points, a draw is NOT allowed
public class BasketballRules implements PointsRules {

    public String getSportName()   { return "Basketball"; }
    public int getWinPoints()      { return 2; }
    public int getDrawPoints()     { return 0; }
    public boolean isDrawAllowed() { return false; }
    public int getMaxPlayers()     { return 15; }
}
