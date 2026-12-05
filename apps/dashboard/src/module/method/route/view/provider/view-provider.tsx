"use client";
import React, { createContext } from "react";
import { Method } from "../../type";
import readYaml from "@/lib/read-ymal";
import { path } from "../../constant";
import { useAllApi } from "@/module/all-api/provider/all-api";
import { yamlSaver } from "@/lib/save-yaml";

type providerType = {
    deleteApiData: ({ method, api }: { method: Method; api: string }) => Promise<void>;
};

const ViewContext = createContext<providerType>({} as providerType);
export default function ViewProvider({ children }: { children: React.ReactNode }) {
    const { deleteApi, getApi, patchApi, postApi, putApi } = useAllApi();
    async function deleteApiData({ method, api }: { method: Method; api: string }) {
        console.log("Delete API configuration", { method, api });
        let apiList = null;
        switch (method) {
            case "get":
                apiList = getApi;
                break;
            case "post":
                apiList = postApi;
                break;
            case "put":
                apiList = putApi;
                break;
            case "patch":
                apiList = patchApi;
                break;
            case "delete":
                apiList = deleteApi;
                break;
            default:
                throw new Error(`Unsupported method: ${method}`);
        }
        if (!apiList[api]) {
            throw new Error(`API configuration for ${method.toUpperCase()} ${api} does not exist.`);
        }

        try {
            delete apiList[api];
            await yamlSaver(path[method.toUpperCase() as keyof typeof path], apiList);
        } catch (error) {
            console.error(`Failed to delete API configuration for ${method.toUpperCase()} ${api}:`, error);
            throw new Error(`Failed to delete API configuration for. check console for more details.`);
        }
    }

    return <ViewContext.Provider value={{ deleteApiData }}>{children}</ViewContext.Provider>;
}

export function useViewProvider() {
    const context = React.useContext(ViewContext);
    if (!context) {
        throw new Error("useViewProvider must be used within a ViewProvider");
    }
    return context;
}
