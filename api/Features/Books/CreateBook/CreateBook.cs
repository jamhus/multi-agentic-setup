using FastEndpoints;
using Microsoft.AspNetCore.Authorization;
using MultiAgenticSetup.Api.Models;

namespace MultiAgenticSetup.Api.Features.Books;

[AllowAnonymous]
[HttpPost("/books")]
[ProducesResponseType(typeof(BookDetailsResponse), 201)]
public class CreateBook(BookStore store) : Endpoint<CreateBookRequest, BookDetailsResponse>
{
    public override Task HandleAsync(CreateBookRequest req, CancellationToken ct)
    {
        // The validator has already checked that Genre has a value.
        var book = new Book
        {
            Id = Guid.NewGuid(),
            Title = req.Title,
            Author = req.Author,
            Genre = req.Genre!.Value,
            Description = req.Description,
        };
        store.Add(book);

        return Send.CreatedAtAsync<GetBookById>(new { id = book.Id }, BookDetailsResponse.From(book), cancellation: ct);
    }
}
