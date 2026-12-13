import { Trash2 } from "lucide-react";
import React from "react";

import TextInput from "./components/TextInput";
import SelectInput from "./components/SelectInput";
import Toggle from "./components/Toggle";
import ErrorEditor from "./components/ErrorEditor";
import AddFieldButton from "./components/AddFieldButton";

import makeError from "../util/makeError";
import { addArrayField, duplicateFieldKeys, removeArrayField, renameArrayField, updateArrayField } from "../util/array-field";

import { BodyEntry, FieldType } from "../../../../../type";

type BodyProps = {
    field: BodyEntry;
    setBody: React.Dispatch<React.SetStateAction<BodyEntry[]>>;
    nestingLevel?: number;
    duplicateName?: boolean;
    showDuplicateErrors?: boolean;
    showErrorBodyValidation?: boolean;
    showEmptyBodyValidation?: boolean;
};

const fieldTypes: FieldType[] = ["string", "number", "boolean", "url", "json"];

export default function Body({
    field,
    setBody,
    nestingLevel = 0,
    duplicateName = false,
    showDuplicateErrors = false,
    showErrorBodyValidation = false,
    showEmptyBodyValidation = false,
}: BodyProps) {
    const bodyKey = field.key;
    const nestedDuplicateKeys = duplicateFieldKeys(field.type.body || []);

    const setNestedBody: React.Dispatch<React.SetStateAction<BodyEntry[]>> = (action) => {
        setBody((prev) => {
            const currentField = prev.find((item) => item.id === field.id);
            if (!currentField) return prev;

            const currentBody = currentField.type.body || [];
            const updatedBody = typeof action === "function" ? action(currentBody) : action;

            return updateArrayField(prev, field.id, {
                ...currentField,
                type: {
                    ...currentField.type,
                    body: updatedBody,
                },
            });
        });
    };

    const addNestedField = () => {
        setNestedBody((prev) =>
            addArrayField(prev, {
                type: {
                    type: "string",
                    error: makeError(),
                },
                required: false,
                error: makeError(),
            })
        );
    };

    return (
        <div className="p-4 border border-gray-200 rounded-lg space-y-4">
            <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-gray-800">Body Field</p>

                <button
                    type="button"
                    onClick={() => setBody((prev) => removeArrayField(prev, field.id))}
                    className="text-gray-400 hover:text-red-600"
                >
                    <Trash2 size={15} />
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextInput
                    label="Field Name"
                    value={bodyKey}
                    onChange={(v) => setBody((prev) => renameArrayField(prev, field.id, v))}
                    placeholder="username"
                    error={showDuplicateErrors && duplicateName ? "Field names must be unique within each section." : undefined}
                />

                <SelectInput
                    label="Data Type"
                    value={field.type.type}
                    onChange={(v) =>
                        setBody((prev) =>
                            updateArrayField(prev, field.id, {
                                ...field,
                                type: {
                                    ...field.type,
                                    type: v as FieldType,
                                    body: v === "json" ? field.type.body || [] : undefined,
                                },
                            })
                        )
                    }
                    options={fieldTypes}
                />
            </div>

            <ErrorEditor
                title="Data Type Error"
                value={field.type.error}
                showBodyValidationError={showErrorBodyValidation}
                showEmptyBodyValidation={showEmptyBodyValidation && field.type.error !== undefined}
                onChange={(v) =>
                    setBody((prev) =>
                        updateArrayField(prev, field.id, {
                            ...field,
                            type: {
                                ...field.type,
                                error: v,
                            },
                        })
                    )
                }
            />

            <Toggle
                label="Required"
                checked={field.required}
                onChange={(v) => setBody((prev) => updateArrayField(prev, field.id, { ...field, required: v }))}
            />

            {field.required && (
                <ErrorEditor
                    title="Required Validation Error"
                    value={field.error}
                    showBodyValidationError={showErrorBodyValidation}
                    showEmptyBodyValidation={showEmptyBodyValidation && field.error !== undefined}
                    onChange={(v) => setBody((prev) => updateArrayField(prev, field.id, { ...field, error: v }))}
                />
            )}

            <div className="border border-gray-100 rounded-lg p-3 space-y-3">
                <Toggle
                    label="Enable Equals Validation"
                    description="Require this field to match a specific value"
                    checked={!!field.equals}
                    onChange={(v) =>
                        setBody((prev) =>
                            updateArrayField(prev, field.id, {
                                ...field,
                                equals: v ? { value: "", error: makeError() } : undefined,
                            })
                        )
                    }
                />

                {field.equals && (
                    <>
                        <TextInput
                            label="Expected Value"
                            value={
                                typeof field.equals.value === "string"
                                    ? field.equals.value
                                    : JSON.stringify(field.equals.value)
                            }
                            onChange={(v) =>
                                setBody((prev) =>
                                    updateArrayField(prev, field.id, {
                                        ...field,
                                        equals: {
                                            ...field.equals!,
                                            value: v,
                                        },
                                    })
                                )
                            }
                            placeholder="Expected value"
                        />

                        <ErrorEditor
                            title="Equals Validation Error"
                            value={field.equals.error}
                            showBodyValidationError={showErrorBodyValidation}
                            showEmptyBodyValidation={showEmptyBodyValidation && field.equals.error !== undefined}
                            onChange={(v) =>
                                setBody((prev) =>
                                    updateArrayField(prev, field.id, {
                                        ...field,
                                        equals: {
                                            ...field.equals!,
                                            error: v,
                                        },
                                    })
                                )
                            }
                        />
                    </>
                )}
            </div>

            {field.type.type === "json" && (
                <div
                    className={`border ${
                        nestingLevel % 2 === 0 ? "bg-gray-100" : "bg-white"
                    } border-gray-200 rounded-lg p-3 space-y-3`}
                >
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-gray-700">Nested Properties</p>
                    </div>

                    {(field.type.body || []).length === 0 ? (
                        <p className="text-xs text-gray-400 text-center py-4">
                            No nested properties. Add a field to get started.
                        </p>
                    ) : (
                        <div className="space-y-3 pl-2 border-l-2 border-gray-100">
                            {(field.type.body || []).map((nestedField) => (
                                <Body
                                    key={nestedField.id}
                                    nestingLevel={nestingLevel + 1}
                                    field={nestedField}
                                    setBody={setNestedBody}
                                    duplicateName={nestedDuplicateKeys.has(nestedField.key)}
                                    showDuplicateErrors={showDuplicateErrors}
                                    showErrorBodyValidation={showErrorBodyValidation}
                                    showEmptyBodyValidation={showEmptyBodyValidation}
                                />
                            ))}
                        </div>
                    )}

                    <AddFieldButton label="Add Body Field" onClick={addNestedField} />
                </div>
            )}
        </div>
    );
}
