import { Link } from "react-router-dom";
import "./NotFound.css";

function NotFound() {
  return (
    <main className="not-found">
      <img className="not-found-image" src="images/voluteer1.webp" alt="Helping Hands volunteer" />
      <h1>404</h1>
      <h2>Page not found</h2>
      <p>The page you are looking for does not exist.</p>
      <Link to="/">Back to Home</Link>
    </main>
  );
}

export default NotFound;
