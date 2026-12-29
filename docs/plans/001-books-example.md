# 001 – Books (example slice)

- **Status:** Done
- **Approved:** 2026-12-29, by the user
- **Vision link:** none. This is template code, not a product feature: the template has no filled-in vision or roadmap, so it is planned directly instead of through `/kickoff` and `/slice`.

## Goal
A developer or agent starting from the template can see one complete, working feature, from API to form and tests, and copy its patterns. It can be removed with one command.

In the app, the user sees a list of books, adds a book, and sees validation errors next to the right field.

## Scope
In scope:
- List books, get one book, create a book.
- A page with the list and the create form, shown below Health in `App.tsx`.
- Tests on every level.
- `scripts/remove-example.ps1`, and a reminder about it in `/kickoff`.

Out of scope:
- Database: books are kept in memory and disappear on restart. Persistence is chosen per project.
- Update and delete: same patterns, only more code to remove.
- Client routing: a separate decision. `GET /books/{id}` is therefore used only by the API, its fetch function and tests, not by a page.
- Authentication, paging and search.

## API
| Method | Route | Request DTO | Response DTO |
|--------|-------|-------------|--------------|
| GET | `/books` | – | 200 `BookListItemResponse[]`, sorted by title |
| GET | `/books/{id}` | `GetBookByIdRequest` | 200 `BookDetailsResponse`, 404 |
| POST | `/books` | `CreateBookRequest` | 201 `BookDetailsResponse` with `Location`, 400 |

Domain model in `api/Models/` (moved from the feature folder at the user's request after the build): `Book.cs`, never returned by an endpoint, and the enum `BookGenre.cs` (Fiction, NonFiction, Children).

Files in `api/Features/Books/`:
```
BookStore.cs             in-memory store, registered as a singleton
BookDetailsResponse.cs   shared: returned by GetBookById and CreateBook
GetBookList/             GetBookList.cs, BookListItemResponse.cs
GetBookById/             GetBookById.cs, GetBookByIdRequest.cs
CreateBook/              CreateBook.cs, CreateBookRequest.cs, CreateBookValidator.cs
```

DTOs and validation rules:
- `BookListItemResponse(Guid Id, string Title, string Author)`
- `BookDetailsResponse(Guid Id, string Title, string Author, BookGenre Genre, string? Description)`
- `CreateBookRequest(string Title, string Author, BookGenre? Genre, string? Description)`
  - `Title` and `Author`: required, at most 200 characters.
  - `Genre`: required.
  - `Description`: optional, at most 2000 characters.

Change outside the slice, in `Program.cs`: `new JsonStringEnumConverter(allowIntegerValues: false)`, plus the registration of `BookStore`.

## Client
- `src/api/books.ts`: `getBookList`, `getBookById`, `createBook`, using `api` and `unwrap`.
- `src/pages/books/BooksPage.tsx`: heading, form and list.
- `src/pages/books/BookList.tsx`: `useQuery` with key `['books']`; loading, error and empty states.
- `src/pages/books/CreateBookForm.tsx`: `useMutation`; on success it clears the form and invalidates `['books']`. Validation messages from the API are shown with `error.fieldError(...)` next to the field, other errors in an alert. The button is disabled while saving. Labels are connected to their fields.

## Removing the example
`scripts/remove-example.ps1`, with `-DryRun` like `rename.ps1`:
- Deletes `api/Features/Books`, `api/Models/Book.cs`, `api/Models/BookGenre.cs`, its tests, `client/src/api/books*`, `client/src/pages/books` and this plan.
- Removes the lines in `Program.cs` and `App.tsx` that belong to the example, each marked with an `example:books` comment. It stops without changing anything if a marker is missing.
- Works both before and after `rename.ps1`. The next build regenerates the client types.
- `/kickoff` mentions it, and recommends removing the example once the first own slice is done, so there is still real code to copy from until then.

## Tradeoffs and decisions
Checked against a running API in a temporary copy:
- **`Genre` is nullable in the request, with a `NotNull` rule.** Otherwise a missing genre silently becomes the first enum value. The generated type becomes `null | BookGenre`, which also suits an unselected dropdown.
- **Numbers are not accepted as enum values.** Today `"genre": 99` is saved and returned as `99`. `allowIntegerValues: false` fixes it for the whole API.
- **An unknown genre gives a technical 400 message** from the JSON parser under `errors.genre`. Accepted: the form uses a dropdown, so users cannot cause it.
- **201 and 404 are declared with `[ProducesResponseType]`,** so that they appear in the OpenAPI document. Changed after the build at the user's request: it replaced separate `Summary<TEndpoint>` classes, which gave the same status codes and response types.

Other:
- `BookStore` is a concrete class without an interface, per the conventions. It is thread-safe because it is a singleton.
- Validation lives only in the API. The form does not repeat the rules, so there is one source of truth, at the cost of a request to see an error.

## Verification
- **API tests:** the list contains a created book and is sorted; details for an existing id; 404 for an unknown id; 201 with a `Location` that can be fetched; 400 with errors per field; 400 for a numeric genre. Tests must not depend on the store being empty, since they share one API instance.
- **Validator unit tests** with `TestValidate`: each rule, including the length limits.
- **Client tests:** the three fetch functions; `BookList` loading, error, empty and filled; `CreateBookForm` sends the right body, clears after success, and shows a field error and a general error.
- **Generated types:** `BookGenre` is a string union, and both responses differ as intended.
- **`remove-example.ps1`,** in a copy of the repo, both before and after `rename.ps1`: build, all tests and typecheck pass afterwards, and no reference to books remains.
- All CI steps pass, and the page is tried by hand in a browser.

## Open questions
- None that block. Suggested default: the list starts empty rather than with sample books, so the empty state is visible.
