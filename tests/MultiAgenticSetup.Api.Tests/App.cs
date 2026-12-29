using Microsoft.AspNetCore.Hosting;

namespace MultiAgenticSetup.Api.Tests;

/// <summary>Starts the API in memory once and shares it between the tests that use it.</summary>
public class App : AppFixture<Program>
{
    public const string ClientOrigin = "https://client.test";

    protected override void ConfigureApp(IWebHostBuilder a)
        => a.UseSetting("Cors:AllowedOrigins:0", ClientOrigin);
}
