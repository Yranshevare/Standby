/* 
============================================================
this context provider is used at @/app/(frontend)/layout.tsx
=============================================================
*/

"use client";
import readYaml from "@/lib/read-ymal";
import { apiType } from "@workspace/types/api-type";
import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import { GET_PATH, POST_PATH, PUT_PATH, PATCH_PATH, DELETE_PATH } from "@workspace/util/constant";
import { allowMethods, apiListType } from "@workspace/types/dashboard";
import { Method } from "@/module/method/route/type";
import { yamlSaver } from "@/lib/save-yaml";
import { path } from "@/module/method/route/constant";

type contextType = {
    // api: { id: number; api: string; method: string }[];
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

// const api = [
//     {
//         id: 1,
//         api: "/api/users",
//         method: "GET",
//     },
//     {
//         id: 2,
//         api: "/api/users",
//         method: "GET",
//     },
//     {
//         id: 3,
//         api: "/api/users",
//         method: "GET",
//     },
//     {
//         id: 4,
//         api: "/api/users",
//         method: "GET",
//     },
// ];

export function AllApiProvider({ children }: { children: ReactNode }) {
    const [getApi, setGetApi] = useState<apiType>({} as apiType);
    const [postApi, setPostApi] = useState<apiType>({} as apiType);
    const [putApi, setPutApi] = useState<apiType>({} as apiType);
    const [patchApi, setPatchApi] = useState<apiType>({} as apiType);
    const [deleteApi, setDeleteApi] = useState<apiType>({} as apiType);
    const [apiList, setApiList] = useState<apiListType>({} as apiListType);
    const [loading, setLoading] = useState(true);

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

            setPostApi(postApiData);
            setPutApi(putApiData);
            setPatchApi(patchApiData);
            setDeleteApi(deleteApiData);
            setGetApi(getApiData);

            const apiListData: apiListType = { get: [], post: [], put: [], patch: [], delete: [], all: [] };

            Object.entries(getApiData).forEach(([key, value]) => {
                apiListData.all.push({
                    api: key,
                    method: value.method.toLowerCase() as allowMethods,
                });
                apiListData.get.push({
                    api: key,
                    method: value.method.toLowerCase() as allowMethods,
                });
            });
            Object.entries(postApiData).forEach(([key, value]) => {
                apiListData.all.push({
                    api: key,
                    method: value.method.toLowerCase() as allowMethods,
                });
                apiListData.post.push({
                    api: key,
                    method: value.method.toLowerCase() as allowMethods,
                });
            });
            Object.entries(putApiData).forEach(([key, value]) => {
                apiListData.all.push({
                    api: key,
                    method: value.method.toLowerCase() as allowMethods,
                });
                apiListData.put.push({
                    api: key,
                    method: value.method.toLowerCase() as allowMethods,
                });
            });
            Object.entries(patchApiData).forEach(([key, value]) => {
                apiListData.all.push({
                    api: key,
                    method: value.method.toLowerCase() as allowMethods,
                });
                apiListData.patch.push({
                    api: key,
                    method: value.method.toLowerCase() as allowMethods,
                });
            });
            Object.entries(deleteApiData).forEach(([key, value]) => {
                apiListData.all.push({
                    api: key,
                    method: value.method.toLowerCase() as allowMethods,
                });
                apiListData.delete.push({
                    api: key,
                    method: value.method.toLowerCase() as allowMethods,
                });
            });

            setApiList(apiListData);
        } finally {
            setLoading(false);
        }
    }, []);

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

    useEffect(() => {
        refreshApis().catch((error) => {
            console.error("Failed to load API configuration:", error);
        });
    }, [refreshApis]);

    return (
        <allApiContext.Provider
            value={{
                // api,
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
