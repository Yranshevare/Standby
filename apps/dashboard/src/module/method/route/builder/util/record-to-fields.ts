import type { apiData } from "@workspace/types/api-type";
import type { BodyEntry, GetCookieEntry, QueryEntry, SetCookieEntry } from "../../../../../type";
import makeError from "./makeError";

export function recordToFields(data: apiData) {
    let id = 0;
    const nextId = () => id++;

    const bodyFields = (fields: NonNullable<apiData["body"]>): BodyEntry[] =>
        Object.entries(fields).map(([key, field]) => ({
            ...field,
            id: nextId(),
            key,
            type: {
                ...field.type,
                error: field.type.error ?? makeError(),
                body: field.type.body ? bodyFields(field.type.body) : undefined,
            },
            error: field.error ?? makeError(),
            equals: field.equals
                ? { ...field.equals, error: field.equals.error ?? makeError() }
                : undefined,
        }));

    const query: QueryEntry[] = Object.entries(data.query ?? {}).map(([key, field]) => ({
        ...field,
        id: nextId(),
        key,
        type: field.type ? { ...field.type, error: field.type.error ?? makeError() } : { type: "string", error: makeError() },
        error: field.error ?? makeError(),
        equals: field.equals
            ? { ...field.equals, error: field.equals.error ?? makeError() }
            : undefined,
    }));

    const body = bodyFields(data.body ?? {});

    const getCookies: GetCookieEntry[] = Object.entries(data.getCookies ?? {}).map(([key, cookie]) => ({
        ...cookie,
        id: nextId(),
        key,
        type: { ...cookie.type, error: cookie.type.error ?? makeError() },
        error: cookie.error ?? makeError(),
        equals: cookie.equals
            ? { ...cookie.equals, error: cookie.equals.error ?? makeError() }
            : undefined,
    }));

    const setCookies: SetCookieEntry[] = Object.entries(data.setCookies ?? {}).map(([key, cookie]) => ({
        ...cookie,
        id: nextId(),
        key,
    }));

    return { query, body, getCookies, setCookies };
}
