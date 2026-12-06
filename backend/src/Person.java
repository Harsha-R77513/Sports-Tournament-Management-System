// ABSTRACTION: Person is an abstract class. We never create a plain Person,
// we only create a Player or a Coach.
public abstract class Person {

    // ENCAPSULATION: data is private, it can be read only through the getter
    private String name;

    public Person(String name) {
        this.name = name;
    }

    public String getName() {
        return name;
    }

    // Every child class MUST write its own version of this method
    public abstract String getRole();
}
