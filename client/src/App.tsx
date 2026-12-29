import { BooksPage } from './pages/books/BooksPage'; // example:books
import { HealthStatus } from './pages/health/HealthStatus';

export const App = () => (
  <main className="container py-4 d-flex flex-column gap-3">
    <h1>MultiAgenticSetup</h1>
    <HealthStatus />
    <BooksPage /> {/* example:books */}
  </main>
);
