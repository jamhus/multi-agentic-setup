using System.Net;
using System.Net.Http.Json;
using MultiAgenticSetup.Api.Features.Books;
using MultiAgenticSetup.Api.Models;

namespace MultiAgenticSetup.Api.Tests.Features.Books;

public class CreateBookTests(App app) : TestBase<App>
{
    [Fact]
    public async Task Returns_201_with_the_book_and_its_location()
    {
        var (rsp, res) = await app.Client.POSTAsync<CreateBook, CreateBookRequest, BookDetailsResponse>(BookTestData.ValidRequest);

        rsp.StatusCode.ShouldBe(HttpStatusCode.Created);
        res.ShouldBe(new BookDetailsResponse(res.Id, "Dune", "Frank Herbert", BookGenre.Fiction, "Desert planet"));
        res.Id.ShouldNotBe(Guid.Empty);

        var location = await app.Client.GetAsync(rsp.Headers.Location, TestContext.Current.CancellationToken);
        location.StatusCode.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Returns_400_with_errors_per_field()
    {
        var (rsp, res) = await app.Client.POSTAsync<CreateBook, CreateBookRequest, ErrorResponse>(new("", "", null, null));

        rsp.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        res.Errors.Keys.ShouldBe(["title", "author", "genre"], ignoreOrder: true);
    }

    [Fact]
    public async Task Returns_400_for_a_numeric_genre()
    {
        var rsp = await app.Client.PostAsJsonAsync(
            "/books", new { title = "Dune", author = "Frank Herbert", genre = 99 }, TestContext.Current.CancellationToken);

        rsp.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
    }
}
