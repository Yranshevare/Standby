
import type { QueryEntry } from "../../../../../type";
import type { query as ApiQuery } from "@workspace/types/query-type";
import type { BodyEntry } from "../../../../../type";
import type { body as ApiBody } from "@workspace/types/body-type";
import type { GetCookieEntry } from "../../../../../type";
import type { SetCookieEntry } from "../../../../../type";
import type { apiData } from "@workspace/types/api-type";
import type { ErrorConfig } from "../../../../../type";

function parseErrorBody(error: ErrorConfig): ErrorConfig {
    if (typeof error.body !== "string" || error.body.trim() === "") return error;

    return {
        ...error,
        body: JSON.parse(error.body),
    };
}

function queryFieldsToRecord(fields: QueryEntry[]): Record<string, ApiQuery> {
    const record: Record<string, ApiQuery> = {};

    fields.forEach(({ key, id, ...field }) => {
        record[key] = {
            ...field,
            type: field.type ? { ...field.type, error: parseErrorBody(field.type.error) } : undefined,
            error: parseErrorBody(field.error),
            equals: field.equals
                ? { ...field.equals, error: parseErrorBody(field.equals.error) }
                : undefined,
        };
    });

    return record;
}

function bodyFieldsToRecord(fields: BodyEntry[]): Record<string, ApiBody> {
    const record: Record<string, ApiBody> = {};

    fields.forEach(({ key, id, ...field }) => {
        const { body: nestedFields, ...type } = field.type;
        record[key] = {
            ...field,
            type: {
                ...type,
                error: parseErrorBody(type.error),
                body: nestedFields ? bodyFieldsToRecord(nestedFields) : undefined,
            },
            error: parseErrorBody(field.error),
            equals: field.equals
                ? { ...field.equals, error: parseErrorBody(field.equals.error) }
                : undefined,
        };
    });

    return record;
}

function getCookieFieldsToRecord(fields: GetCookieEntry[]): NonNullable<apiData["getCookies"]> {
    return Object.fromEntries(
        fields.map(({ key, id, ...cookie }) => [
            key,
            {
                ...cookie,
                type: { ...cookie.type, error: parseErrorBody(cookie.type.error) },
                error: parseErrorBody(cookie.error),
                equals: cookie.equals
                    ? { ...cookie.equals, error: parseErrorBody(cookie.equals.error) }
                    : undefined,
            },
        ])
    );
}

function setCookieFieldsToRecord(fields: SetCookieEntry[]): NonNullable<apiData["setCookies"]> {
    return Object.fromEntries(fields.map(({ key, id, ...cookie }) => [key, cookie]));
}

export {
    queryFieldsToRecord,
    bodyFieldsToRecord,
    getCookieFieldsToRecord,
    setCookieFieldsToRecord,
};
