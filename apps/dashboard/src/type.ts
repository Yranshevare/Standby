import { body } from "@workspace/types/body-type";
import { getCookie, setCookie } from "@workspace/types/cookie-type";
import { query } from "@workspace/types/query-type";

type ErrorConfig = {
    body: any;
    responseStatus: number;
};

type Method = "get" | "post" | "put" | "patch" | "delete";

type FieldType = "string" | "number" | "boolean" | "json" | "url";

type QueryField = Omit<query, "type"> & { id: number; type: NonNullable<query["type"]> };
type QueryEntry = QueryField & { key: string };
type BodyField = Omit<body, "type"> & {
    id: number;
    type: Omit<body["type"], "body"> & {
        body?: BodyEntry[];
    };
};
type BodyEntry = BodyField & { key: string };
type GetCookieEntry = getCookie & { id: number; key: string };
type SetCookieEntry = setCookie & { id: number; key: string };

export type {
    ErrorConfig,
    FieldType,
    Method,
    QueryField,
    QueryEntry,
    BodyField,
    BodyEntry,
    GetCookieEntry,
    SetCookieEntry,
};
