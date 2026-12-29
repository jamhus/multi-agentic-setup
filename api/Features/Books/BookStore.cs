using System.Collections.Concurrent;
using MultiAgenticSetup.Api.Models;

namespace MultiAgenticSetup.Api.Features.Books;

/// <summary>Keeps books in memory until the API restarts. Replace with real persistence in a project.</summary>
public class BookStore
{
    private readonly ConcurrentDictionary<Guid, Book> _books = new();

    public IEnumerable<Book> GetAll() => _books.Values;

    public Book? Find(Guid id) => _books.GetValueOrDefault(id);

    public void Add(Book book) => _books[book.Id] = book;
}
