/*
============================================================
This context provider is used at @/app/(frontend)/layout.tsx
============================================================
*/

"use client";

import readYaml from "@/lib/read-ymal";
import { apiType } from "@workspace/types/api-type";
import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import { GET_PATH, POST_PATH, PUT_PATH, PATCH_PATH, DELETE_PATH } from "@workspace/util/constant";
import { allowMethods, apiListType } from "@workspace/types/dashboard";
import { Method } from "@/type";
import { yamlSaver } from "@/lib/save-yaml";
import { path } from "@/constant";

type contextType = {
    getApi: apiType;
    postApi: apiType;
    putApi: apiType;
    patchApi: apiType;
    deleteApi: apiType;
    apiList: apiListType;
    loading: boolean;
    refreshApis: () => Promise<void>;
    deleteApiData: ({ method, api }: { method: Method; api: string }) => Promise<void>;
};

const allApiContext = createContext<contextType>({} as contextType);

export function AllApiProvider({ children }: { children: ReactNode }) {
    const [getApi, setGetApi] = useState<apiType>({} as apiType);
    const [postApi, setPostApi] = useState<apiType>({} as apiType);
    const [putApi, setPutApi] = useState<apiType>({} as apiType);
    const [patchApi, setPatchApi] = useState<apiType>({} as apiType);
    const [deleteApi, setDeleteApi] = useState<apiType>({} as apiType);

    const [apiList, setApiList] = useState<apiListType>({
        get: [],
        post: [],
        put: [],
        patch: [],
        delete: [],
        all: [],
    });

    const [loading, setLoading] = useState(true);

    // Refresh all API configurations
    const refreshApis = useCallback(async () => {
        setLoading(true);

        try {
            const [getApiData, postApiData, putApiData, patchApiData, deleteApiData] = await Promise.all([
                readYaml(GET_PATH),
                readYaml(POST_PATH),
                readYaml(PUT_PATH),
                readYaml(PATCH_PATH),
                readYaml(DELETE_PATH),
            ]);

            // Handle empty YAML files
            const apiData = {
                get: getApiData ?? {},
                post: postApiData ?? {},
                put: putApiData ?? {},
                patch: patchApiData ?? {},
                delete: deleteApiData ?? {},
            };

            setGetApi(apiData.get);
            setPostApi(apiData.post);
            setPutApi(apiData.put);
            setPatchApi(apiData.patch);
            setDeleteApi(apiData.delete);

            // Generate API list dynamically
            const apiListData: apiListType = {
                get: [],
                post: [],
                put: [],
                patch: [],
                delete: [],
                all: [],
            };

            (Object.entries(apiData) as [Method, apiType][]).forEach(([method, data]) => {
                Object.entries(data).forEach(([key, value]) => {
                    const item = {
                        api: key,
                        method: value.method.toLowerCase() as allowMethods,
                    };

                    apiListData[method].push(item);
                    apiListData.all.push(item);
                });
            });

            setApiList(apiListData);
        } catch (error) {
            console.error("Failed to refresh API configurations:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    // Delete API configuration
    const deleteApiData = async ({ method, api }: { method: Method; api: string }) => {
        console.log("Delete API configuration", { method, api });

        let apiList: apiType;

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
            // Avoid directly mutating React state
            const updatedApiList = { ...apiList };
            delete updatedApiList[api];

            // Save updated configuration
            await yamlSaver(path[method.toUpperCase() as keyof typeof path], updatedApiList);

            // Refresh context after successful deletion
            await refreshApis();
        } catch (error) {
            console.error(`Failed to delete API configuration for ${method.toUpperCase()} ${api}:`, error);

            throw new Error(`Failed to delete API configuration. Check console for more details.`);
        }
    };

    useEffect(() => {
        refreshApis().catch((error) => {
            console.error("Failed to load API configuration:", error);
        });
    }, [refreshApis]);

    return (
        <allApiContext.Provider
            value={{
                getApi,
                postApi,
                putApi,
                patchApi,
                deleteApi,
                apiList,
                loading,
                refreshApis,
                deleteApiData,
            }}
        >
            {children}
        </allApiContext.Provider>
    );
}

export function useAllApi() {
    return useContext(allApiContext);
}
