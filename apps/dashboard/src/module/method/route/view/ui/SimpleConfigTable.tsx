import EmptyState from "./EmptyState";
import ErrorDetails from "./ErrorDetails";
import type { query } from "@workspace/types/query-type";

function SimpleConfigTable({ data, type }: { data: Record<string, query>; type: "params" | "query" }) {
    const entries = Object.entries(data || {});

    if (!entries.length) {
        return <EmptyState message="No parameters configured" />;
    }

    return (
        <div className="space-y-3">
            {entries.map(([key, field]) => (
                <div key={key} className="rounded-lg border border-gray-200 bg-gray-50/70 overflow-hidden">
                    <div className="p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <code className="text-sm font-semibold text-gray-800">{key}</code>
                                <span className="text-[11px] px-2 py-0.5 rounded bg-gray-200 text-gray-600">
                                    {type === "params" ? "string" : field.type?.type || "string"}
                                </span>
                            </div>

                            {field.required ? (
                                <span className="text-[11px] font-medium text-green-700 bg-green-50 border border-green-100 px-2 py-1 rounded">
                                    Required
                                </span>
                            ) : (
                                <span className="text-[11px] text-gray-500 bg-gray-100 px-2 py-1 rounded">Optional</span>
                            )}
                        </div>

                        {field.equals && (
                            <div className="mt-3 p-2.5 rounded-md bg-blue-50 border border-blue-100">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 mb-1">Equals Validation</p>
                                <p className="text-xs text-blue-800">
                                    Expected value: <code className="font-semibold">{JSON.stringify(field.equals.value)}</code>
                                </p>
                                <ErrorDetails error={field.equals.error} title="Value" />
                            </div>
                        )}

                        {field.required && field.error ? <ErrorDetails error={field.error} title="Required" /> : null}
                        {field.type?.error && <ErrorDetails error={field.type.error} title="Type" />}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default SimpleConfigTable;
