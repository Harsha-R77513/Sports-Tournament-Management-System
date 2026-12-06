// INTERFACE: a list of methods that every sport must provide.
// An interface only says WHAT to do. Each sport class says HOW.
public interface PointsRules {

    String getSportName();
    int getWinPoints();
    int getDrawPoints();
    boolean isDrawAllowed();
    int getMaxPlayers();
}
