import { BodyEntry } from "../../../../../type";
import { duplicateFieldKeys } from "./array-field";

function hasDuplicateKeys(fields: { key: string }[]): boolean {
    return duplicateFieldKeys(fields).size > 0;
}

function hasDuplicateBodyKeys(fields: BodyEntry[]): boolean {
    return hasDuplicateKeys(fields) || fields.some((field) => field.type.body && hasDuplicateBodyKeys(field.type.body));
}

export { hasDuplicateKeys, hasDuplicateBodyKeys };
