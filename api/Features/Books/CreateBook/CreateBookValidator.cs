using FastEndpoints;
using FluentValidation;

namespace MultiAgenticSetup.Api.Features.Books;

public class CreateBookValidator : Validator<CreateBookRequest>
{
    public CreateBookValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Author).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Genre).NotNull();
        RuleFor(x => x.Description).MaximumLength(2000);
    }
}
