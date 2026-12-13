export function isEmptyErrorBody(body: unknown): boolean {
    return typeof body === "string" && body.trim() === "";
}

export default function isValidErrorBody(body: unknown): boolean {
    if (typeof body !== "string") return body !== undefined;
    if (isEmptyErrorBody(body)) return true;

    try {
        JSON.parse(body);
        return true;
    } catch {
        return false;
    }
}
