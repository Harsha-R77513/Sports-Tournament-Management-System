// EXCEPTION HANDLING: our own exception class.
// We throw it whenever the user does something wrong (e.g. duplicate team name).
public class TournamentException extends Exception {

    public TournamentException(String message) {
        super(message);   // the message is shown on the website
    }
}
