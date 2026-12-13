"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileJson, Cookie, Code2, Save, LoaderCircle } from "lucide-react";
import type { apiData } from "@workspace/types/api-type";
import type { BodyEntry, GetCookieEntry, Method, QueryEntry, SetCookieEntry } from "../../../../../type";
import Section from "./components/Section";
import TextInput from "./components/TextInput";
import makeError from "../util/makeError";
import AddFieldButton from "./components/AddFieldButton";
import { addArrayField, duplicateFieldKeys } from "../util/array-field";
import TextArea from "./components/TextArea";
import Query from "./Query";
import Body from "./body";
import GetCookies from "./get-cookies";
import SetCookies from "./set-cookies";
import Header from "./header";
import Basic from "./basic";
import { hasInvalidBodyErrorBody, hasInvalidGetCookieErrorBody, hasInvalidQueryErrorBody } from "../util/handle-invalid";
import { hasDuplicateBodyKeys, hasDuplicateKeys } from "../util/handle-duplicate";
import { useBuilder } from "../provider/builder-provider";
import { methods } from "../../../../../constant";
import { recordToFields } from "../util/record-to-fields";
import { useAllApi } from "@/module/all-api/provider/all-api";
import { toast } from "@/components/ui/toast";

export default function Builder({
    params,
    initialData,
    originalMethod,
    originalRoute,
}: {
    params: Promise<{ method: string; route: string }>;
    initialData?: apiData;
    originalMethod?: Method;
    originalRoute?: string;
}) {
    const router = useRouter();

    const { saveData, updateData } = useBuilder();
    const { refreshApis } = useAllApi();

    const [method, setMethod] = useState<Method>("get");
    const [route, setRoute] = useState("");

    const [query, setQuery] = useState<QueryEntry[]>([]);
    const [body, setBody] = useState<BodyEntry[]>([]);
    const [getCookies, setGetCookies] = useState<GetCookieEntry[]>([]);
    const [setCookies, setSetCookies] = useState<SetCookieEntry[]>([]);

    const [response, setResponse] = useState("{}");
    const [responseStatus, setResponseStatus] = useState(200);
    const [latency, setLatency] = useState("");
    const [formError, setFormError] = useState("");
    const [showDuplicateErrors, setShowDuplicateErrors] = useState(false);
    const [duplicateSubmitAttempt, setDuplicateSubmitAttempt] = useState(0);
    const [responseJsonError, setResponseJsonError] = useState(false);
    const [showErrorBodyValidation, setShowErrorBodyValidation] = useState(false);
    const [jsonSubmitAttempt, setJsonSubmitAttempt] = useState(0);
    const [showRequiredBodyValidation, setShowRequiredBodyValidation] = useState(false);
    const [requiredBodySubmitAttempt, setRequiredBodySubmitAttempt] = useState(0);

    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (duplicateSubmitAttempt === 0) return;

        document.querySelector<HTMLElement>('[data-duplicate-field="true"]')?.scrollIntoView({
            behavior: "smooth",
            block: "center",
        });
    }, [duplicateSubmitAttempt]);

    useEffect(() => {
        if (jsonSubmitAttempt === 0) return;

        document.querySelector<HTMLElement>('[data-json-validation-error="true"]')?.scrollIntoView({
            behavior: "smooth",
            block: "center",
        });
    }, [jsonSubmitAttempt]);

    useEffect(() => {
        if (requiredBodySubmitAttempt === 0) return;

        const errorBody = document.querySelector<HTMLElement>('[data-required-error-body="true"]');
        errorBody?.scrollIntoView({ behavior: "smooth", block: "center" });
        errorBody?.querySelector("textarea")?.focus({ preventScroll: true });
    }, [requiredBodySubmitAttempt]);

    useEffect(() => {
        let cancelled = false;

        async function loadRoute() {
            const { method: routeMethod, route: routeName } = await params;

            if (cancelled) return;

            const decodedRoute = decodeURIComponent(routeName);

            setMethod(methods.includes(routeMethod.toLowerCase() as Method) ? (routeMethod.toLowerCase() as Method) : "get");
            setRoute(originalRoute ?? decodedRoute);

            if (initialData) {
                setMethod(originalMethod ?? (routeMethod.toLowerCase() as Method));
                setRoute(originalRoute ?? decodedRoute);
                const fields = recordToFields(initialData);
                setQuery(fields.query);
                setBody(fields.body);
                setGetCookies(fields.getCookies);
                setSetCookies(fields.setCookies);
                setResponse(JSON.stringify(initialData.response ?? {}, null, 2));
                setResponseStatus(initialData.responseStatus ?? 200);
                setLatency(initialData.latency === undefined ? "" : String(initialData.latency));
            } else {
                setRoute(decodedRoute);
            }
        }

        loadRoute();

        return () => {
            cancelled = true;
        };
    }, [params, initialData, originalMethod, originalRoute]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setFormError("");

        try {
            // validating the data
            let parsedResponse: any;

            try {
                parsedResponse = JSON.parse(response);
            } catch {
                setFormError("Response must contain valid JSON.");
                setResponseJsonError(true);
                setJsonSubmitAttempt((attempt) => attempt + 1);
                return;
            }

            setResponseJsonError(false);

            // console.log(query[0].error?.body==="")

            if (query.some((q) => q.required && q.error?.body === "")) {
                setFormError("Query parameters with required fields must have a default value.");
                setShowDuplicateErrors(true);
                setDuplicateSubmitAttempt((attempt) => attempt + 1);
                setShowRequiredBodyValidation(true);
                setRequiredBodySubmitAttempt((attempt) => attempt + 1);
                return;
            }

            if (body.some((b) => b.required && b.error?.body === "")) {
                setFormError("Body parameters with required fields must have a default value.");
                setShowDuplicateErrors(true);
                setDuplicateSubmitAttempt((attempt) => attempt + 1);
                setShowRequiredBodyValidation(true);
                setRequiredBodySubmitAttempt((attempt) => attempt + 1);
                return;
            }

            if (getCookies.some((g) => g.required && g.error?.body === "")) {
                setFormError("Get cookies with required fields must have a default value.");
                setShowDuplicateErrors(true);
                setDuplicateSubmitAttempt((attempt) => attempt + 1);
                setShowRequiredBodyValidation(true);
                setRequiredBodySubmitAttempt((attempt) => attempt + 1);
                return;
            }

            if (hasInvalidQueryErrorBody(query) || hasInvalidBodyErrorBody(body) || hasInvalidGetCookieErrorBody(getCookies)) {
                setFormError("Error response bodies must contain valid JSON.");
                setShowErrorBodyValidation(true);
                setJsonSubmitAttempt((attempt) => attempt + 1);
                return;
            }

            if (!route.trim()) {
                setFormError("API route is required.");
                return;
            }

            if (responseStatus < 100 || responseStatus > 599) {
                setFormError("Enter a valid HTTP response status.");
                return;
            }

            if ([query, getCookies, setCookies].some(hasDuplicateKeys) || hasDuplicateBodyKeys(body)) {
                setFormError("Field names must be unique within each section.");
                setShowDuplicateErrors(true);
                setDuplicateSubmitAttempt((attempt) => attempt + 1);
                return;
            }

            // If all validations pass, save the data
            try {
                await toast.promise(
                    (async () => {
                        const data = {
                            route,
                            method,
                            latency,
                            response: parsedResponse,
                            responseStatus,
                            query,
                            body,
                            getCookies,
                            setCookies,
                        };

                        // await new Promise((resolve) => setTimeout(resolve, 3000));

                        if (initialData && originalMethod && originalRoute !== undefined) {
                            await updateData({ ...data, originalMethod, originalRoute });
                        } else {
                            await saveData(data);
                        }
                    })(),
                    {
                        loading: "Saving configuration...",
                        success: "Configuration saved successfully!",
                        error: (error) => {
                            console.error("Error saving configuration:", error);
                            return "Error while saving configuration. Please check the console.";
                        },
                    }
                );

                // Runs ONLY if saving succeeds
                try {
                    await refreshApis();
                } catch (error) {
                    toast.add({
                        type: "error",
                        description: "Error while refreshing API list. Please check the console for more details.",
                    });
                    console.error("Error refreshing API list:", error);
                }
                router.push(`/${method}/${encodeURIComponent(route)}/view`);
            } catch (error) {
                console.error("Operation failed:", error);
            }
        } catch (error) {
            console.log(error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="w-full min-w-0 flex flex-col px-6 lg:px-10 py-6">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs text-gray-400 font-medium mb-6">
                <span>Workspace</span>
                <span>/</span>
                <span>{method ? method : "All APIs"}</span>
                <span>/</span>
                <span className="text-gray-700">{initialData ? "Edit API" : "Configure API"}</span>
            </div>

            {/* Header */}
            <Header method={method} editing={Boolean(initialData)} />

            <div className="my-7 border-t border-gray-200" />

            <form onSubmit={handleSubmit} className="space-y-7">
                {/* Basic Configuration */}
                <Basic method={method} route={route} setMethod={setMethod} setRoute={setRoute} />

                {/* Query */}
                <Section title="Query Parameters" description="Configure query string fields and their validation" icon={Code2} optional>
                    {query.map((field) => (
                        <Query
                            key={field.id}
                            field={field}
                            setQuery={setQuery}
                            duplicateName={showDuplicateErrors && duplicateFieldKeys(query).has(field.key)}
                            showErrorBodyValidation={showErrorBodyValidation}
                            showRequiredBodyValidation={showRequiredBodyValidation}
                        />
                    ))}

                    <AddFieldButton
                        label="Add Query Parameter"
                        onClick={() =>
                            setQuery((prev) =>
                                addArrayField(prev, {
                                    type: { type: "string", error: makeError() },
                                    required: false,
                                    error: makeError(),
                                })
                            )
                        }
                    />
                </Section>

                {/* Body */}
                <Section title="Request Body" description="Define request payload fields and validation rules" icon={FileJson} optional>
                    {body.map((field) => (
                        <Body
                            key={field.id}
                            field={field}
                            setBody={setBody}
                            duplicateName={duplicateFieldKeys(body).has(field.key)}
                            showDuplicateErrors={showDuplicateErrors}
                            showErrorBodyValidation={showErrorBodyValidation}
                            showRequiredBodyValidation={showRequiredBodyValidation}
                        />
                    ))}

                    <AddFieldButton
                        label="Add Body Field"
                        onClick={() =>
                            setBody((prev) =>
                                addArrayField(prev, {
                                    type: {
                                        type: "string",
                                        error: makeError(),
                                    },
                                    required: false,
                                    error: makeError(),
                                })
                            )
                        }
                    />
                </Section>

                {/* Get Cookies */}
                <Section title="Get Cookies" description="Define cookies expected in incoming requests" icon={Cookie} optional>
                    {getCookies.map((cookie) => (
                        <GetCookies
                            key={cookie.id}
                            cookie={cookie}
                            setGetCookies={setGetCookies}
                            duplicateName={showDuplicateErrors && duplicateFieldKeys(getCookies).has(cookie.key)}
                            showErrorBodyValidation={showErrorBodyValidation}
                            showRequiredBodyValidation={showRequiredBodyValidation}
                        />
                    ))}

                    <AddFieldButton
                        label="Add Get Cookie"
                        onClick={() =>
                            setGetCookies((prev) =>
                                addArrayField(prev, {
                                    type: { type: "string", error: makeError() },
                                    required: false,
                                    error: makeError(),
                                })
                            )
                        }
                    />
                </Section>

                {/* Set Cookies */}
                <Section title="Set Cookies" description="Configure cookies sent in the API response" icon={Cookie} optional>
                    {setCookies.map((cookie) => (
                        <SetCookies
                            key={cookie.id}
                            cookie={cookie}
                            setSetCookies={setSetCookies}
                            duplicateName={showDuplicateErrors && duplicateFieldKeys(setCookies).has(cookie.key)}
                        />
                    ))}

                    <AddFieldButton
                        label="Add Set Cookie"
                        onClick={() =>
                            setSetCookies((prev) =>
                                addArrayField(prev, {
                                    value: "",
                                    path: "/",
                                    httpOnly: false,
                                    secure: false,
                                    sameSite: "lax",
                                })
                            )
                        }
                    />
                </Section>

                {/* Response */}
                <Section title="Expected Response" description="Define the response returned by this endpoint" icon={FileJson}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <TextInput
                            label="Response Status"
                            type="number"
                            value={responseStatus}
                            onChange={(v) => setResponseStatus(Number(v))}
                            placeholder="200"
                        />

                        <TextInput label="Latency (ms)" type="number" value={latency} onChange={setLatency} placeholder="120" />
                    </div>

                    <TextArea
                        label="Response Body (JSON)"
                        value={response}
                        onChange={setResponse}
                        rows={9}
                        placeholder={'{\n  "success": true,\n  "data": {}\n}'}
                        error={responseJsonError ? "Response must contain valid JSON." : undefined}
                    />
                </Section>

                {/* Submit */}
                {formError && <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-sm text-red-700">{formError}</div>}

                <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 border-t border-gray-200 pt-5">
                    <div className="flex items-center gap-2">
                        <button
                            type="submit"
                            disabled={submitting}
                            className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-700 shadow-sm ${submitting ? "opacity-50 bg-gray-700 cursor-not-allowed" : ""}`}
                        >
                            {!submitting ? (
                                <>
                                    <Save size={16} />
                                    {initialData ? "Save Changes" : "Save Configuration"}
                                </>
                            ) : (
                                <>
                                    <LoaderCircle className="animate-spin" />
                                </>
                            )}
                        </button>
                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() => router.back()}
                            className={`px-4 py-2.5 rounded-lg border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 ${submitting ? "opacity-50 cursor-not-allowed" : ""}`}
                        >
                            Cancel
                        </button>
                    </div>
                    <p className="text-xs text-gray-400">Review your configuration before submitting.</p>
                </div>
            </form>
        </div>
    );
}
