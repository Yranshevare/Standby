import React from "react";
import TextInput from "./components/TextInput";
import { Trash2 } from "lucide-react";
import SelectInput from "./components/SelectInput";
import Toggle from "./components/Toggle";
import { SetCookieEntry } from "../../../../../type";
import { removeArrayField, renameArrayField, updateArrayField } from "../util/array-field";

export default function SetCookies({
    cookie,
    setSetCookies,
    duplicateName,
}: {
    cookie: SetCookieEntry;
    setSetCookies: React.Dispatch<React.SetStateAction<SetCookieEntry[]>>;
    duplicateName: boolean;
}) {
    const cookieKey = cookie.key;

    return (
        <div className="p-4 border border-gray-200 rounded-lg space-y-4">
            <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-800">Response Cookie</p>
                <button
                    type="button"
                    onClick={() => setSetCookies((prev) => removeArrayField(prev, cookie.id))}
                    className="text-gray-400 hover:text-red-600"
                >
                    <Trash2 size={15} />
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextInput
                    label="Cookie Name"
                    value={cookieKey}
                    onChange={(v) => setSetCookies((prev) => renameArrayField(prev, cookie.id, v))}
                    placeholder="token"
                    error={duplicateName ? "Field names must be unique within each section." : undefined}
                />

                <TextInput
                    label="Cookie Value"
                    value={cookie.value}
                    onChange={(v) => setSetCookies((prev) => updateArrayField(prev, cookie.id, { ...cookie, value: v }))}
                    placeholder="Cookie value"
                />

                <TextInput
                    label="Path"
                    value={cookie.path ?? ""}
                    onChange={(v) => setSetCookies((prev) => updateArrayField(prev, cookie.id, { ...cookie, path: v || undefined }))}
                    placeholder="/"
                />

                <TextInput
                    label="Max Age (seconds)"
                    type="number"
                    value={cookie.maxAge ?? ""}
                    onChange={(v) =>
                        setSetCookies((prev) =>
                            updateArrayField(prev, cookie.id, { ...cookie, maxAge: v === "" ? undefined : Number(v) })
                        )
                    }
                    placeholder="3600"
                />

                <SelectInput
                    label="Same Site"
                    value={cookie.sameSite || "lax"}
                    onChange={(v) =>
                        setSetCookies((prev) =>
                            updateArrayField(prev, cookie.id, { ...cookie, sameSite: v as NonNullable<SetCookieEntry["sameSite"]> })
                        )
                    }
                    options={["strict", "lax", "none"]}
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <Toggle
                    label="HTTP Only"
                    checked={!!cookie.httpOnly}
                    onChange={(v) => setSetCookies((prev) => updateArrayField(prev, cookie.id, { ...cookie, httpOnly: v }))}
                />

                <Toggle
                    label="Secure"
                    checked={!!cookie.secure}
                    onChange={(v) => setSetCookies((prev) => updateArrayField(prev, cookie.id, { ...cookie, secure: v }))}
                />
            </div>
        </div>
    );
}
