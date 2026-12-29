using System.Net;
using MultiAgenticSetup.Api.Features.Books;

namespace MultiAgenticSetup.Api.Tests.Features.Books;

public class GetBookListTests(App app) : TestBase<App>
{
    [Fact]
    public async Task Returns_created_books_sorted_by_title()
    {
        // The store is shared with other tests, so only these two books are compared.
        var last = await app.CreateBookAsync("zebra");
        var first = await app.CreateBookAsync("Aardvark");

        var (rsp, res) = await app.Client.GETAsync<GetBookList, List<BookListItemResponse>>();

        rsp.StatusCode.ShouldBe(HttpStatusCode.OK);
        res.Where(book => book.Id == first.Id || book.Id == last.Id).ShouldBe(
        [
            new BookListItemResponse(first.Id, "Aardvark", first.Author),
            new BookListItemResponse(last.Id, "zebra", last.Author),
        ]);
    }
}
