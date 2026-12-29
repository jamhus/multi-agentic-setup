import { BookList } from './BookList';
import { CreateBookForm } from './CreateBookForm';

export const BooksPage = () => (
  <section className="d-flex flex-column gap-3">
    <h2>Books</h2>
    <CreateBookForm />
    <BookList />
  </section>
);
