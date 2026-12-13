import { Trash2 } from "lucide-react";
import React from "react";
import TextInput from "./components/TextInput";
import SelectInput from "./components/SelectInput";
import Toggle from "./components/Toggle";
import ErrorEditor from "./components/ErrorEditor";
import makeError from "../util/makeError";
import { QueryEntry } from "../../../../../type";
import { removeArrayField, renameArrayField, updateArrayField } from "../util/array-field";

export default function Query({
    field,
    setQuery,
    duplicateName,
    showErrorBodyValidation,
    showEmptyBodyValidation,
}: {
    field: QueryEntry;
    setQuery: React.Dispatch<React.SetStateAction<QueryEntry[]>>;
    duplicateName: boolean;
    showErrorBodyValidation: boolean;
    showEmptyBodyValidation: boolean;
}) {
    const queryKey = field.key;

    return (
        <div className="p-4 border border-gray-200 rounded-lg space-y-4">
            <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-gray-800">Query Field</p>

                <button
                    type="button"
                    onClick={() => setQuery((prev) => removeArrayField(prev, field.id))}
                    className="text-gray-400 hover:text-red-600"
                >
                    <Trash2 size={15} />
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextInput
                    label="Field Name"
                    value={queryKey}
                    onChange={(v) => setQuery((prev) => renameArrayField(prev, field.id, v))}
                    placeholder="page"
                    error={duplicateName ? "Field names must be unique within each section." : undefined}
                />

                <SelectInput
                    label="Data Type"
                    value={field.type?.type || "string"}
                    onChange={(v) =>
                        setQuery((prev) =>
                            updateArrayField(prev, field.id, {
                                ...field,
                                type: {
                                    ...field.type,
                                    type: v as QueryEntry["type"]["type"],
                                    error: field.type?.error || makeError(),
                                },
                            })
                        )
                    }
                    options={["string", "number", "boolean"]}
                />
            </div>

            <ErrorEditor
                title="Type Validation Error"
                value={field.type?.error || makeError()}
                showBodyValidationError={showErrorBodyValidation}
                showEmptyBodyValidation={showEmptyBodyValidation && field.type?.error !== undefined}
                onChange={(v) =>
                    setQuery((prev) =>
                        updateArrayField(prev, field.id, {
                            ...field,
                            type: { ...field.type, error: v },
                        })
                    )
                }
            />

            <Toggle
                label="Required"
                checked={field.required}
                onChange={(v) => setQuery((prev) => updateArrayField(prev, field.id, { ...field, required: v }))}
            />
            {field.required && (
                <ErrorEditor
                    title="Required Validation Error"
                    value={field.error || makeError()}
                    showBodyValidationError={showErrorBodyValidation}
                    showEmptyBodyValidation={showEmptyBodyValidation && field.error !== undefined}
                    onChange={(v) => setQuery((prev) => updateArrayField(prev, field.id, { ...field, error: v }))}
                />
            )}

            <div className="border border-gray-100 rounded-lg p-3 space-y-3">
                <Toggle
                    label="Enable Equals Validation"
                    description="Require this field to match a specific value"
                    checked={!!field.equals}
                    onChange={(v) =>
                        setQuery((prev) =>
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
                            value={typeof field.equals.value === "string" ? field.equals.value : JSON.stringify(field.equals.value)}
                            onChange={(v) =>
                                setQuery((prev) =>
                                    updateArrayField(prev, field.id, {
                                        ...field,
                                        equals: { ...field.equals!, value: v },
                                    })
                                )
                            }
                            placeholder="Expected value"
                        />

                        <ErrorEditor
                            title="Equals Validation Error"
                            value={field.equals.error || makeError()}
                            showBodyValidationError={showErrorBodyValidation}
                            showEmptyBodyValidation={showEmptyBodyValidation && field.equals.error !== undefined}
                            onChange={(v) =>
                                setQuery((prev) =>
                                    updateArrayField(prev, field.id, {
                                        ...field,
                                        equals: { ...field.equals!, error: v },
                                    })
                                )
                            }
                        />
                    </>
                )}
            </div>
        </div>
    );
}
