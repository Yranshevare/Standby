
"use client";

import { useContext, createContext } from "react";
import {
    BodyEntry,
    GetCookieEntry,
    Method,
    QueryEntry,
    SetCookieEntry,
} from "../../../../../type";

import { apiData } from "@workspace/types/api-type";

import {
    bodyFieldsToRecord,
    getCookieFieldsToRecord,
    queryFieldsToRecord,
    setCookieFieldsToRecord,
} from "../util/fields-to-record";

import readYaml from "@/lib/read-ymal";
import { yamlSaver } from "@/lib/save-yaml";
import { path } from "../../../../../constant";

type saveDataPropsType = {
    route: string;
    method: Method;
    originalRoute?: string;
    originalMethod?: Method;
    latency: string;
    response: any;
    responseStatus: number;
    query: QueryEntry[];
    body: BodyEntry[];
    getCookies: GetCookieEntry[];
    setCookies: SetCookieEntry[];
};

type saveDataProps = Omit<
    saveDataPropsType,
    "originalRoute" | "originalMethod"
>;

type BuilderContextType = {
    saveData: (props: saveDataProps) => Promise<void>;
    updateData: (
        props: saveDataPropsType & {
            originalRoute: string;
            originalMethod: Method;
        }
    ) => Promise<void>;
};

const BuilderContext = createContext<BuilderContextType>(
    {} as BuilderContextType
);

export default function BuilderProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    async function writeData({
        route,
        method,
        originalRoute,
        originalMethod,
        latency,
        response,
        responseStatus,
        query,
        body,
        getCookies,
        setCookies,
    }: saveDataPropsType) {
        const configuredApi: apiData = {
            method: method.toUpperCase() as apiData["method"],
            latency: latency ? Number(latency) : undefined,
            response,
            responseStatus,
            query: query.length > 0 ? queryFieldsToRecord(query) : undefined,
            body: body.length > 0 ? bodyFieldsToRecord(body) : undefined,
            getCookies:
                getCookies.length > 0
                    ? getCookieFieldsToRecord(getCookies)
                    : undefined,
            setCookies:
                setCookies.length > 0
                    ? setCookieFieldsToRecord(setCookies)
                    : undefined,
        };

        const filePath =
            path[method.toUpperCase() as keyof typeof path];

        // Handle empty YAML files
        const apiList = (await readYaml(filePath)) ?? {};

        // Creating a new route
        if (originalRoute === undefined || originalMethod === undefined) {
            if (apiList[route]) {
                throw new Error(
                    `Route ${route} already exists in ${method.toUpperCase()} API list.`
                );
            }

            apiList[route] = configuredApi;

            await yamlSaver(filePath, apiList);
            return;
        }

        const originalFilePath =
            path[originalMethod.toUpperCase() as keyof typeof path];

        // Handle empty original YAML files as well
        const originalApiList =
            originalFilePath === filePath
                ? apiList
                : (await readYaml(originalFilePath)) ?? {};

        if (!originalApiList[originalRoute]) {
            throw new Error(
                `Route ${originalRoute} no longer exists in ${originalMethod.toUpperCase()} API list.`
            );
        }

        if (
            (route !== originalRoute || method !== originalMethod) &&
            apiList[route]
        ) {
            throw new Error(
                `Route ${route} already exists in ${method.toUpperCase()} API list.`
            );
        }

        apiList[route] = configuredApi;

        // Updating within the same HTTP method
        if (originalFilePath === filePath) {
            if (route !== originalRoute) {
                delete apiList[originalRoute];
            }

            await yamlSaver(filePath, apiList);
            return;
        }

        // Moving route between HTTP methods
        delete originalApiList[originalRoute];

        await yamlSaver(filePath, apiList);
        await yamlSaver(originalFilePath, originalApiList);
    }

    async function saveData(props: saveDataProps) {
        await writeData(props);
    }

    async function updateData(
        props: saveDataPropsType & {
            originalRoute: string;
            originalMethod: Method;
        }
    ) {
        await writeData(props);
    }

    return (
        <BuilderContext.Provider value={{ saveData, updateData }}>
            {children}
        </BuilderContext.Provider>
    );
}

export function useBuilder() {
    return useContext(BuilderContext);
}
