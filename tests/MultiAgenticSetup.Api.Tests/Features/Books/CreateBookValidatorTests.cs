using FluentValidation.TestHelper;
using MultiAgenticSetup.Api.Features.Books;

namespace MultiAgenticSetup.Api.Tests.Features.Books;

public class CreateBookValidatorTests
{
    private static readonly CreateBookRequest Valid = BookTestData.ValidRequest;
    private readonly CreateBookValidator _validator = new();

    [Fact]
    public void Accepts_a_valid_request()
        => _validator.TestValidate(Valid).ShouldNotHaveAnyValidationErrors();

    [Fact]
    public void Accepts_the_maximum_lengths()
        => _validator.TestValidate(Valid with { Title = Text(200), Author = Text(200), Description = Text(2000) })
            .ShouldNotHaveAnyValidationErrors();

    [Fact]
    public void Accepts_a_missing_description()
        => _validator.TestValidate(Valid with { Description = null }).ShouldNotHaveAnyValidationErrors();

    [Theory]
    [InlineData("")]
    [InlineData("  ")]
    public void Requires_title_and_author(string value)
    {
        var result = _validator.TestValidate(Valid with { Title = value, Author = value });

        result.ShouldHaveValidationErrorFor(x => x.Title);
        result.ShouldHaveValidationErrorFor(x => x.Author);
    }

    [Fact]
    public void Requires_a_genre()
        => _validator.TestValidate(Valid with { Genre = null }).ShouldHaveValidationErrorFor(x => x.Genre);

    [Fact]
    public void Rejects_values_that_are_too_long()
    {
        var result = _validator.TestValidate(Valid with { Title = Text(201), Author = Text(201), Description = Text(2001) });

        result.ShouldHaveValidationErrorFor(x => x.Title);
        result.ShouldHaveValidationErrorFor(x => x.Author);
        result.ShouldHaveValidationErrorFor(x => x.Description);
    }

    private static string Text(int length) => new('a', length);
}
