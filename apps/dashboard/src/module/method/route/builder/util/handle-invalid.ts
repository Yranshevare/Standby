import type { ErrorConfig } from "../../../../../type";
import type { QueryEntry } from "../../../../../type";
import type { BodyEntry } from "../../../../../type";
import type { GetCookieEntry } from "../../../../../type";
import isValidErrorBody, { isEmptyErrorBody } from "./isValidErrorBody";

function hasInvalidErrorBody(error?: ErrorConfig): boolean {
    return error !== undefined && !isValidErrorBody(error.body);
}

function hasEmptyErrorBody(error?: ErrorConfig): boolean {
    return error !== undefined && isEmptyErrorBody(error.body);
}

function hasEmptyQueryErrorBody(fields: QueryEntry[]): boolean {
    return fields.some(
        (field) =>
            hasEmptyErrorBody(field.type.error) ||
            (field.required && hasEmptyErrorBody(field.error)) ||
            hasEmptyErrorBody(field.equals?.error)
    );
}

function hasEmptyBodyErrorBody(fields: BodyEntry[]): boolean {
    return fields.some(
        (field) =>
            hasEmptyErrorBody(field.type.error) ||
            (field.required && hasEmptyErrorBody(field.error)) ||
            hasEmptyErrorBody(field.equals?.error) ||
            (field.type.body ? hasEmptyBodyErrorBody(field.type.body) : false)
    );
}

function hasEmptyGetCookieErrorBody(fields: GetCookieEntry[]): boolean {
    return fields.some(
        (cookie) =>
            hasEmptyErrorBody(cookie.type.error) ||
            (cookie.required && hasEmptyErrorBody(cookie.error)) ||
            hasEmptyErrorBody(cookie.equals?.error)
    );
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

export {
    hasInvalidErrorBody,
    hasInvalidQueryErrorBody,
    hasInvalidBodyErrorBody,
    hasInvalidGetCookieErrorBody,
    hasEmptyQueryErrorBody,
    hasEmptyBodyErrorBody,
    hasEmptyGetCookieErrorBody,
};
