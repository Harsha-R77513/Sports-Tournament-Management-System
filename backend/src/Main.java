import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;

// START HERE. Running this file starts the backend (the Java server).
// The website (frontend) sends requests to this server and shows the answers.
public class Main {

    public static void main(String[] args) throws Exception {
        int port = 8080;

        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/api", new ApiHandler());   // every URL starting with /api goes to ApiHandler
        server.start();

        System.out.println("Backend started. Server is running at http://localhost:" + port);
        System.out.println("Now open frontend/index.html in the browser.");
    }
}
