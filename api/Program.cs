using System.Text.Json.Serialization;
using FastEndpoints;
using FastEndpoints.OpenApi;
using MultiAgenticSetup.Api.Features.Books; // example:books

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddFastEndpoints().OpenApiDocument(o =>
{
    o.ShortSchemaNames = true;
    o.EnableJWTBearerAuth = false;
});
// Cors:AllowedOrigins in appsettings.Development.json; in production e.g. the variable Cors__AllowedOrigins__0.
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options => options.AddPolicy("Client", policy =>
    policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod()));
builder.Services.AddSingleton<BookStore>(); // example:books

var app = builder.Build();
app.UseHttpsRedirection();
app.UseCors("Client");
app.UseFastEndpoints(c =>
{
    c.Endpoints.ShortNames = true; // operation ids like "GetHealth" instead of the full namespace
    c.Serializer.Options.Converters.Add(new JsonStringEnumConverter(allowIntegerValues: false));
});
app.MapOpenApi();

// Writes obj/openapi/v1.json and exits when started with --export-openapi-docs true (used by the build).
await app.ExportOpenApiDocsAndExitAsync("v1");

app.Run();
