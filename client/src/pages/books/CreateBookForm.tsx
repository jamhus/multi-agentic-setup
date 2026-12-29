import { useState } from 'react';
import type { ReactNode, SubmitEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createBook } from '../../api/books';
import { ApiError } from '../../api/client';
import type { BookGenre, CreateBookRequest } from '../../models/rawmodels/schema';

const emptyBook: CreateBookRequest = { title: '', author: '', genre: null, description: null };

// A Record, so a genre added in the API is a compile error here until it has a label.
const genreLabels: Record<BookGenre, string> = {
  Fiction: 'Fiction',
  NonFiction: 'Non-fiction',
  Children: 'Children',
};

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}

const Field = ({ id, label, error, children }: FieldProps) => (
  <div>
    <label className="form-label" htmlFor={id}>{label}</label>
    {children}
    {error && <div className="invalid-feedback" id={`${id}-error`}>{error}</div>}
  </div>
);

export const CreateBookForm = () => {
  const queryClient = useQueryClient();
  const [book, setBook] = useState(emptyBook);
  
  const { mutate, isPending, error } = useMutation({
    mutationFn: createBook,
    onSuccess: () => {
      setBook(emptyBook);
      return queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });

  // The API owns the validation rules; its messages are shown next to the fields.
  const fieldError = (field: keyof CreateBookRequest) =>
    error instanceof ApiError ? error.fieldError(field) : undefined;

  const hasFieldErrors = error instanceof ApiError && Object.keys(error.fieldErrors).length > 0;

  const controlProps = (field: keyof CreateBookRequest, baseClass = 'form-control') => {
    const invalid = Boolean(fieldError(field));
    return {
      id: `book-${field}`,
      className: `${baseClass}${invalid ? ' is-invalid' : ''}`,
      'aria-invalid': invalid,
      'aria-describedby': invalid ? `book-${field}-error` : undefined,
    };
  };

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    mutate(book);
  };

  return (
    <form className="d-flex flex-column gap-3" onSubmit={handleSubmit} noValidate>
      {error && !hasFieldErrors && <div className="alert alert-danger mb-0" role="alert">{error.message}</div>}
      <Field id="book-title" label="Title" error={fieldError('title')}>
        <input
          {...controlProps('title')}
          value={book.title}
          onChange={(event) => setBook({ ...book, title: event.target.value })}
        />
      </Field>
      <Field id="book-author" label="Author" error={fieldError('author')}>
        <input
          {...controlProps('author')}
          value={book.author}
          onChange={(event) => setBook({ ...book, author: event.target.value })}
        />
      </Field>
      <Field id="book-genre" label="Genre" error={fieldError('genre')}>
        <select
          {...controlProps('genre', 'form-select')}
          value={book.genre ?? ''}
          onChange={(event) => setBook({ ...book, genre: (event.target.value || null) as BookGenre | null })}
        >
          <option value="">Choose a genre</option>
          {Object.entries(genreLabels).map(([genre, label]) => (
            <option key={genre} value={genre}>{label}</option>
          ))}
        </select>
      </Field>
      <Field id="book-description" label="Description (optional)" error={fieldError('description')}>
        <textarea
          {...controlProps('description')}
          value={book.description ?? ''}
          onChange={(event) => setBook({ ...book, description: event.target.value || null })}
        />
      </Field>
      <button className="btn btn-primary align-self-start" type="submit" disabled={isPending}>
        {isPending ? 'Saving...' : 'Add book'}
      </button>
    </form>
  );
};
