using MultiAgenticSetup.Api.Models;

namespace MultiAgenticSetup.Api.Features.Books;

/// <remarks>Genre is nullable so that a missing value is a validation error, not silently the first genre.</remarks>
public record CreateBookRequest(string Title, string Author, BookGenre? Genre, string? Description);
