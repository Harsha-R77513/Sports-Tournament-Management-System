// INHERITANCE: Coach is also a Person.
public class Coach extends Person {

    public Coach(String name) {
        super(name);
    }

    // METHOD OVERRIDING: Coach gives a different answer than Player
    public String getRole() {
        return "Coach";
    }
}
