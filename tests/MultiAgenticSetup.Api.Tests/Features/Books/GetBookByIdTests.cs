using System.Net;
using MultiAgenticSetup.Api.Features.Books;

namespace MultiAgenticSetup.Api.Tests.Features.Books;

public class GetBookByIdTests(App app) : TestBase<App>
{
    [Fact]
    public async Task Returns_the_book()
    {
        var created = await app.CreateBookAsync("Dune");

        var (rsp, res) = await app.Client.GETAsync<GetBookById, GetBookByIdRequest, BookDetailsResponse>(new(created.Id));

        rsp.StatusCode.ShouldBe(HttpStatusCode.OK);
        res.ShouldBe(created);
    }

    [Fact]
    public async Task Returns_404_for_an_unknown_id()
    {
        var rsp = await app.Client.GETAsync<GetBookById, GetBookByIdRequest>(new(Guid.NewGuid()));

        rsp.StatusCode.ShouldBe(HttpStatusCode.NotFound);
    }
}
