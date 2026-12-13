import React from "react";
import SelectInput from "./components/SelectInput";
import { Trash2 } from "lucide-react";
import TextInput from "./components/TextInput";
import Toggle from "./components/Toggle";
import makeError from "../util/makeError";
import ErrorEditor from "./components/ErrorEditor";
import { GetCookieEntry } from "../../../../../type";
import { removeArrayField, renameArrayField, updateArrayField } from "../util/array-field";

export default function GetCookies({
    cookie,
    setGetCookies,
    duplicateName,
    showErrorBodyValidation,
    showEmptyBodyValidation,
}: {
    cookie: GetCookieEntry;
    setGetCookies: React.Dispatch<React.SetStateAction<GetCookieEntry[]>>;
    duplicateName: boolean;
    showErrorBodyValidation: boolean;
    showEmptyBodyValidation: boolean;
}) {
    const cookieKey = cookie.key;

    return (
        <div className="p-4 border border-gray-200 rounded-lg space-y-4">
            <div className="flex justify-between items-center">
                <p className="text-xs font-semibold text-gray-800">Cookie</p>
                <button
                    type="button"
                    onClick={() => setGetCookies((prev) => removeArrayField(prev, cookie.id))}
                    className="text-gray-400 hover:text-red-600"
                >
                    <Trash2 size={15} />
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextInput
                    label="Cookie Name"
                    value={cookieKey}
                    onChange={(v) => setGetCookies((prev) => renameArrayField(prev, cookie.id, v))}
                    placeholder="sessionId"
                    error={duplicateName ? "Field names must be unique within each section." : undefined}
                />

                <SelectInput
                    label="Data Type"
                    value={cookie.type?.type || "string"}
                    onChange={(v) =>
                        setGetCookies((prev) =>
                            updateArrayField(prev, cookie.id, {
                                ...cookie,
                                type: { ...cookie.type, type: v as GetCookieEntry["type"]["type"] },
                            })
                        )
                    }
                    options={["string", "number", "boolean"]}
                />
            </div>

            <ErrorEditor
                title="Type Error"
                value={cookie.type?.error || makeError()}
                showBodyValidationError={showErrorBodyValidation}
                showEmptyBodyValidation={showEmptyBodyValidation && cookie.type?.error !== undefined}
                onChange={(v) =>
                    setGetCookies((prev) =>
                        updateArrayField(prev, cookie.id, {
                            ...cookie,
                            type: { ...cookie.type, error: v },
                        })
                    )
                }
            />

            <Toggle
                label="Required"
                checked={cookie.required}
                onChange={(v) => setGetCookies((prev) => updateArrayField(prev, cookie.id, { ...cookie, required: v }))}
            />
            {cookie.required && (
                <ErrorEditor
                    title="Required Validation Error"
                    value={cookie.error || makeError()}
                    showBodyValidationError={showErrorBodyValidation}
                    showEmptyBodyValidation={showEmptyBodyValidation && cookie.error !== undefined}
                    onChange={(v) => setGetCookies((prev) => updateArrayField(prev, cookie.id, { ...cookie, error: v }))}
                />
            )}

            <div className="border border-gray-100 rounded-lg p-3 space-y-3">
                <Toggle
                    label="Enable Equals Validation"
                    description="Require this field to match a specific value"
                    checked={!!cookie.equals}
                    onChange={(v) =>
                        setGetCookies((prev) =>
                            updateArrayField(prev, cookie.id, {
                                ...cookie,
                                equals: v ? { value: "", error: makeError() } : undefined,
                            })
                        )
                    }
                />

                {cookie.equals && (
                    <>
                        <TextInput
                            label="Expected Value"
                            value={typeof cookie.equals.value === "string" ? cookie.equals.value : JSON.stringify(cookie.equals.value)}
                            onChange={(v) =>
                                setGetCookies((prev) =>
                                    updateArrayField(prev, cookie.id, {
                                        ...cookie,
                                        equals: { ...cookie.equals!, value: v },
                                    })
                                )
                            }
                            placeholder="Expected value"
                        />

                        <ErrorEditor
                            title="Equals Validation Error"
                            value={cookie.equals.error || makeError()}
                            showBodyValidationError={showErrorBodyValidation}
                            showEmptyBodyValidation={showEmptyBodyValidation && cookie.equals.error !== undefined}
                            onChange={(v) =>
                                setGetCookies((prev) =>
                                    updateArrayField(prev, cookie.id, {
                                        ...cookie,
                                        equals: { ...cookie.equals!, error: v },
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
