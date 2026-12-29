using FastEndpoints;

namespace MultiAgenticSetup.Api.Features.Books;

/// <summary>Declares the responses in the OpenAPI document.</summary>
public class GetBookByIdSummary : Summary<GetBookById>
{
    public GetBookByIdSummary()
    {
        Response<BookDetailsResponse>(200, "The book.");
        Response(404, "No book has this id.");
    }
}
