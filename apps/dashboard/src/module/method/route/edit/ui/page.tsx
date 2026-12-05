"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Loader from "@/components/loader";
import { useAllApi } from "@/module/all-api/provider/all-api";
import Builder from "@/module/method/route/builder/ui/page";
import type { apiData, apiType } from "@workspace/types/api-type";
import type { Method } from "../../../../../type";
import { methods } from "../../../../../constant";

export default function Editor({ params }: { params: Promise<{ method: string; route: string }> }) {
    const { deleteApi, getApi, patchApi, postApi, putApi, loading } = useAllApi();
    const [selectedApi, setSelectedApi] = useState<{ method: Method; route: string; data: apiData } | null>(null);
    const [notFound, setNotFound] = useState(false);
    const [resolved, setResolved] = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function loadRoute() {
            if (loading) return;

            try {
                const { method: routeMethod, route: routeName } = await params;
                const methodName = routeMethod.toLowerCase() as Method;
                const route = decodeURIComponent(routeName);
                const apiMaps: Record<Method, apiType> = {
                    get: getApi,
                    post: postApi,
                    put: putApi,
                    patch: patchApi,
                    delete: deleteApi,
                };
                const data = methods.includes(methodName) ? apiMaps[methodName][route] : undefined;

                if (cancelled) return;
                if (!data) {
                    setSelectedApi(null);
                    setNotFound(true);
                } else {
                    setSelectedApi({ method: methodName, route, data });
                    setNotFound(false);
                }
                setResolved(true);
            } catch (error) {
                console.error("Failed to load API for editing:", error);
                if (!cancelled) {
                    setSelectedApi(null);
                    setNotFound(true);
                    setResolved(true);
                }
            }
        }

        loadRoute();

        return () => {
            cancelled = true;
        };
    }, [params, loading, getApi, postApi, putApi, patchApi, deleteApi]);

    if (notFound || !selectedApi) {
        return (
            <div className="w-full min-h-[60vh] flex flex-col items-center justify-center px-6">
                <h1 className="text-lg font-semibold text-gray-900">API Not Found</h1>
                <p className="text-sm text-gray-500 mt-1 text-center">The requested API endpoint does not exist or has been removed.</p>
                <Link href="/" className="mt-5 text-sm font-medium text-gray-700 hover:text-black">
                    Back to Workspace
                </Link>
            </div>
        );
    }

    return <Builder params={params} initialData={selectedApi.data} originalMethod={selectedApi.method} originalRoute={selectedApi.route} />;
}
