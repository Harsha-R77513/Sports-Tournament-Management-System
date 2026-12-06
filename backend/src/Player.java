// INHERITANCE: Player "is a" Person, so it gets name and getName() for free.
public class Player extends Person {

    private int jerseyNumber;
    private String position;

    public Player(String name, int jerseyNumber, String position) {
        super(name);                       // call the Person constructor
        this.jerseyNumber = jerseyNumber;
        this.position = position;
    }

    public int getJerseyNumber() {
        return jerseyNumber;
    }

    public String getPosition() {
        return position;
    }

    // METHOD OVERRIDING: Player gives its own answer
    public String getRole() {
        return "Player";
    }
}
