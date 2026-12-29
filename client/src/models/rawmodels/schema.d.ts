/**
 * Auto-generated from the API's OpenAPI document by scripts/generate-models.mjs.
 * Do not make direct changes to the file.
 */

export interface BookDetailsResponse {
    /** Format: uuid */
    id: string;
    title: string;
    author: string;
    genre: BookGenre;
    description: null | string;
}

export type BookGenre = "Fiction" | "NonFiction" | "Children";

export interface BookListItemResponse {
    /** Format: uuid */
    id: string;
    title: string;
    author: string;
}

export interface CreateBookRequest {
    title: string;
    author: string;
    genre: null | BookGenre;
    description: null | string;
}

export interface ErrorResponse {
    /**
     * Format: int32
     * @description the http status code sent to the client. default is 400.
     * @default 400
     */
    statusCode: number;
    /**
     * @description the message for the error response
     * @default One or more errors occurred!
     */
    message: string;
    /** @description the collection of errors for the current context */
    errors?: {
        [key: string]: string[];
    };
}

export interface HealthResponse {
    status: string;
    /** Format: date-time */
    timestamp: string;
}
