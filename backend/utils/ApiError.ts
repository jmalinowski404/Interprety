import type { ZodError } from "zod";
import { StatusCodes } from "http-status-codes";

export type FieldError = {
    field: string;
    message: string;
};

type ApiErrorOptions = {
    status: number;
    title: string;
    detail: string;
    type?: string;
    errors?: FieldError[];
};

export class ApiError extends Error {
    readonly status: number;
    readonly title: string;
    readonly detail: string;
    readonly type: string;
    readonly errors?: FieldError[];

    constructor({ status, title, detail, type = "about:blank", errors }: ApiErrorOptions) {
        super(detail);
        this.name = "ApiError";
        this.status = status;
        this.title = title;
        this.detail = detail;
        this.type = type;
        this.errors = errors;
    }

    static badRequest(detail: string) {
        return new ApiError({
            status: StatusCodes.BAD_REQUEST,
            title: "Nieprawidłowe żądanie.",
            detail,
            type: "/problems/bad-request"
        });
    }

    static unauthorized(detail = "Brak poprawnego uwierzytelnienia.") {
        return new ApiError({
            status: StatusCodes.UNAUTHORIZED,
            title: "Brak uwierzytelnienia.",
            detail,
            type: "/problems/unauthorized"
        });
    }

    static forbidden(detail = "Brak uprawnień do wykonania tej operacji.") {
        return new ApiError({
            status: StatusCodes.FORBIDDEN,
            title: "Brak uprawnień.",
            detail,
            type: "/problems/forbidden"
        });
    }

    static notFound(detail: string) {
        return new ApiError({
            status: StatusCodes.NOT_FOUND,
            title: "Nie znaleziono zasobu.",
            detail,
            type: "/problems/not-found"
        });
    }

    static conflict(detail: string, type = "/problems/conflict") {
        return new ApiError({
            status: StatusCodes.CONFLICT,
            title: "Konflikt ze stanem zasobu.",
            detail,
            type
        });
    }

    static unprocessable(detail: string, errors?: FieldError[]) {
        return new ApiError({
            status: StatusCodes.UNPROCESSABLE_ENTITY,
            title: "Błędne dane wejściowe.",
            detail,
            type: "/problems/validation-error",
            errors
        });
    }

    static fromZod(error: ZodError, detail: string) {
        return ApiError.unprocessable(
            detail,
            error.issues.map((issue) => ({
                field: issue.path.map(String).join("."),
                message: issue.message
            }))
        );
    }

    static internal(detail = "Wystąpił nieoczekiwany błąd serwera podczas przetwarzania żądania.") {
        return new ApiError({
            status: StatusCodes.INTERNAL_SERVER_ERROR,
            title: "Wewnętrzny błąd serwera.",
            detail,
            type: "/problems/internal"
        });
    }
}
