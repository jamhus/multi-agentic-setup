using MultiAgenticSetup.Api.Features.Books;
using MultiAgenticSetup.Api.Models;

namespace MultiAgenticSetup.Api.Tests.Features.Books;

public static class BookTestData
{
    public static readonly CreateBookRequest ValidRequest = new("Dune", "Frank Herbert", BookGenre.Fiction, "Desert planet");

    public static async Task<BookDetailsResponse> CreateBookAsync(this App app, string title)
    {
        var (_, res) = await app.Client.POSTAsync<CreateBook, CreateBookRequest, BookDetailsResponse>(ValidRequest with { Title = title });
        return res;
    }
}
