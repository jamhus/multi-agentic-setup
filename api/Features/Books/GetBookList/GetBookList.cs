using FastEndpoints;
using Microsoft.AspNetCore.Authorization;

namespace MultiAgenticSetup.Api.Features.Books;

[AllowAnonymous]
[HttpGet("/books")]
public class GetBookList(BookStore store) : EndpointWithoutRequest<List<BookListItemResponse>>
{
    public override Task HandleAsync(CancellationToken ct)
    {
        var books = store.GetAll()
            .OrderBy(book => book.Title, StringComparer.OrdinalIgnoreCase)
            .Select(book => new BookListItemResponse(book.Id, book.Title, book.Author))
            .ToList();

        return Send.OkAsync(books, ct);
    }
}
