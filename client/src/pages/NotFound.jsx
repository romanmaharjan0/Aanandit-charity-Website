import { Link } from 'react-router-dom';
import { useTitle } from '../hooks.js';

export default function NotFound() {
  useTitle('Page not found');
  return (
    <section className="container">
      <h1>We couldn’t find that page.</h1>
      <p>It may have moved, or it is not published yet. Please try again shortly or contact ACC directly.</p>
      <Link to="/">Return home</Link>
    </section>
  );
}
