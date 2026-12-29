namespace MultiAgenticSetup.Api.Tests;

public class CorsTests(App app) : TestBase<App>
{
    [Theory]
    [InlineData(App.ClientOrigin, true)]
    [InlineData("https://other.test", false)]
    public async Task Only_configured_origins_are_allowed(string origin, bool allowed)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, "/health");
        request.Headers.Add("Origin", origin);

        using var response = await app.Client.SendAsync(request, TestContext.Current.CancellationToken);

        response.Headers.TryGetValues("Access-Control-Allow-Origin", out var values).ShouldBe(allowed);
        if (allowed) values.ShouldBe([origin]);
    }
}
