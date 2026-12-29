using FastEndpoints;
using Microsoft.AspNetCore.Authorization;

namespace MultiAgenticSetup.Api.Features.Health;

[AllowAnonymous]
[HttpGet("/health")]
public class GetHealth : EndpointWithoutRequest<HealthResponse>
{
    public override Task HandleAsync(CancellationToken ct = default)
        => Send.OkAsync(new HealthResponse("ok", DateTimeOffset.UtcNow), cancellation: ct);
}
