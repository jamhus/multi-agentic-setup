import { useQuery } from '@tanstack/react-query';
import { getBookList } from '../../api/books';

export const BookList = () => {
  const { data, isPending, error } = useQuery({
    queryKey: ['books'],
    queryFn: ({ signal }) => getBookList(signal),
  });
  if (isPending) return <div>Loading books...</div>;
  if (error) return <div className="alert alert-danger" role="alert">{error.message}</div>;
  if (data.length === 0) return <p className="text-body-secondary">No books yet.</p>;
  return (
    <ul className="list-group">
      {data.map((book) => (
        <li key={book.id} className="list-group-item d-flex justify-content-between gap-3">
          <span>{book.title}</span>
          <span className="text-body-secondary">{book.author}</span>
        </li>
      ))}
    </ul>
  );
};
