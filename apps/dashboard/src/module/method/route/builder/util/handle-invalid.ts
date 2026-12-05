import type { ErrorConfig } from "../../../../../type";
import type { QueryEntry } from "../../../../../type";
import type { BodyEntry } from "../../../../../type";
import type { GetCookieEntry } from "../../../../../type";
import isValidErrorBody from "./isValidErrorBody";

function hasInvalidErrorBody(error?: ErrorConfig): boolean {
    return error !== undefined && !isValidErrorBody(error.body);
}

function hasInvalidQueryErrorBody(fields: QueryEntry[]): boolean {
    return fields.some(
        (field) =>
            hasInvalidErrorBody(field.type.error) ||
            hasInvalidErrorBody(field.error) ||
            hasInvalidErrorBody(field.equals?.error)
    );
}

function hasInvalidBodyErrorBody(fields: BodyEntry[]): boolean {
    return fields.some(
        (field) =>
            hasInvalidErrorBody(field.type.error) ||
            hasInvalidErrorBody(field.error) ||
            hasInvalidErrorBody(field.equals?.error) ||
            (field.type.body ? hasInvalidBodyErrorBody(field.type.body) : false)
    );
}

function hasInvalidGetCookieErrorBody(fields: GetCookieEntry[]): boolean {
    return fields.some(
        (cookie) =>
            hasInvalidErrorBody(cookie.type.error) ||
            hasInvalidErrorBody(cookie.error) ||
            hasInvalidErrorBody(cookie.equals?.error)
    );
}

export { hasInvalidErrorBody, hasInvalidQueryErrorBody, hasInvalidBodyErrorBody, hasInvalidGetCookieErrorBody };
