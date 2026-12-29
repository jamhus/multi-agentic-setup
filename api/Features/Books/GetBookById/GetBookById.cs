using FastEndpoints;
using Microsoft.AspNetCore.Authorization;

namespace MultiAgenticSetup.Api.Features.Books;

[AllowAnonymous]
[HttpGet("/books/{id}")]
public class GetBookById(BookStore store) : Endpoint<GetBookByIdRequest, BookDetailsResponse>
{
    public override Task HandleAsync(GetBookByIdRequest req, CancellationToken ct)
        => store.Find(req.Id) is { } book
            ? Send.OkAsync(BookDetailsResponse.From(book), ct)
            : Send.NotFoundAsync(ct);
}
