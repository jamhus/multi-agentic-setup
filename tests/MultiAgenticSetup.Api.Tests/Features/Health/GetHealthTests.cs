using System.Net;
using MultiAgenticSetup.Api.Features.Health;
using MultiAgenticSetup.Api.Models.Dtos.Health;

namespace MultiAgenticSetup.Api.Tests.Features.Health;

public class GetHealthTests(App app) : TestBase<App>
{
    [Fact]
    public async Task Returns_ok_status()
    {
        var (rsp, res) = await app.Client.GETAsync<GetHealth, HealthResponse>();

        rsp.StatusCode.ShouldBe(HttpStatusCode.OK);
        res.Status.ShouldBe("ok");
        res.Timestamp.ShouldBeInRange(DateTimeOffset.UtcNow.AddMinutes(-1), DateTimeOffset.UtcNow.AddMinutes(1));
    }
}
