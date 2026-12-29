using MultiAgenticSetup.Api.Models;

namespace MultiAgenticSetup.Api.Features.Books;

public record BookDetailsResponse(Guid Id, string Title, string Author, BookGenre Genre, string? Description)
{
    public static BookDetailsResponse From(Book book)
        => new(book.Id, book.Title, book.Author, book.Genre, book.Description);
}
