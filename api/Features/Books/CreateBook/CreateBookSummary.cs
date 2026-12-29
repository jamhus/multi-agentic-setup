using FastEndpoints;

namespace MultiAgenticSetup.Api.Features.Books;

/// <summary>Declares the success response in the OpenAPI document. FastEndpoints adds 400 because of the validator.</summary>
public class CreateBookSummary : Summary<CreateBook>
{
    public CreateBookSummary() => Response<BookDetailsResponse>(201, "The book was created.");
}
