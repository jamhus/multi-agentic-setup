using System.ComponentModel.DataAnnotations;

namespace MultiAgenticSetup.Api.Models;

public class Book
{
    public Guid Id { get; set; }

    [MaxLength(200)]
    public required string Title { get; set; }

    [MaxLength(200)]
    public required string Author { get; set; }

    public BookGenre Genre { get; set; }

    [MaxLength(2000)]
    public string? Description { get; set; }
}
