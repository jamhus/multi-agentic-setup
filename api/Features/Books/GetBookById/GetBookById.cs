using FastEndpoints;
using Microsoft.AspNetCore.Authorization;

namespace MultiAgenticSetup.Api.Features.Books;

[AllowAnonymous]
[HttpGet("/books/{id}")]
[ProducesResponseType(typeof(BookDetailsResponse), 200)]
[ProducesResponseType(404)]
public class GetBookById(BookStore store) : Endpoint<GetBookByIdRequest, BookDetailsResponse>
{
    public override Task HandleAsync(GetBookByIdRequest req, CancellationToken ct)
        => store.Find(req.Id) is { } book
            ? Send.OkAsync(BookDetailsResponse.From(book), ct)
            : Send.NotFoundAsync(ct);
}
