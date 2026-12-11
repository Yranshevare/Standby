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
        if (field.required && field.error) {
            record[key] = {
                type: field.type ? { ...field.type, error: parseErrorBody(field.type.error) } : undefined,
                required: field.required,
                error: parseErrorBody(field.error),
                equals: field.equals ? { ...field.equals, error: parseErrorBody(field.equals.error) } : undefined,
            };
        }
        return (record[key] = {
            type: field.type ? { ...field.type, error: parseErrorBody(field.type.error) } : undefined,
            required: field.required,
            equals: field.equals ? { ...field.equals, error: parseErrorBody(field.equals.error) } : undefined,
        });
    });

    return record;
}

function bodyFieldsToRecord(fields: BodyEntry[]): Record<string, ApiBody> {
    const record: Record<string, ApiBody> = {};

    fields.forEach(({ key, id, ...field }) => {
        const { body: nestedFields, ...type } = field.type;
        if (field.required && field.error) {
            record[key] = {
                type: {
                    ...type,
                    error: parseErrorBody(type.error),
                    body: nestedFields ? bodyFieldsToRecord(nestedFields) : undefined,
                },
                required: field.required,
                error: parseErrorBody(field.error),
                equals: field.equals ? { ...field.equals, error: parseErrorBody(field.equals.error) } : undefined,
            };
        }
        return (record[key] = {
            required: field.required,
            type: {
                ...type,
                error: parseErrorBody(type.error),
                body: nestedFields ? bodyFieldsToRecord(nestedFields) : undefined,
            },
            equals: field.equals ? { ...field.equals, error: parseErrorBody(field.equals.error) } : undefined,
        });
    });

    return record;
}

function getCookieFieldsToRecord(fields: GetCookieEntry[]): NonNullable<apiData["getCookies"]> {
    return Object.fromEntries(
        fields.map(({ key, id, ...cookie }) => {
            if (cookie.required && cookie.error) {
                return [
                    key,
                    {
                        type: { ...cookie.type, error: parseErrorBody(cookie.type.error) },
                        required: cookie.required,
                        error: parseErrorBody(cookie.error),
                        equals: cookie.equals ? { ...cookie.equals, error: parseErrorBody(cookie.equals.error) } : undefined,
                    },
                ];
            }
            return [
                    key,
                    {
                        ...cookie,
                        type: { ...cookie.type, error: parseErrorBody(cookie.type.error) },
                        required: cookie.required,
                        equals: cookie.equals ? { ...cookie.equals, error: parseErrorBody(cookie.equals.error) } : undefined,
                    },
                ];
        })
    );
}

function setCookieFieldsToRecord(fields: SetCookieEntry[]): NonNullable<apiData["setCookies"]> {
    return Object.fromEntries(fields.map(({ key, id, ...cookie }) => [key, cookie]));
}

export { queryFieldsToRecord, bodyFieldsToRecord, getCookieFieldsToRecord, setCookieFieldsToRecord };
