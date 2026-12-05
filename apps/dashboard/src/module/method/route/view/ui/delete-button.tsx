"use client";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { Trash2, AlertTriangle, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { Method } from "../../type";
import { useViewProvider } from "../provider/view-provider";
import { useAllApi } from "@/module/all-api/provider/all-api";

export default function DeleteButton({method, api}: {method: Method, api: string}) {
    const [open, setOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const {deleteApiData} = useViewProvider();
    const {refreshApis} = useAllApi()

    const router = useRouter();
    async function handleDelete() {
        try {
            setDeleting(true);
            // await new Promise((resolve) => setTimeout(resolve, 2000)); // Simulate an async operation
            await deleteApiData({ method, api });
            toast.add({
                type: "success",
                description: "API configuration deleted successfully.",
            });
            refreshApis();
            router.push(`/${method}`);
        } catch (error) {
            toast.add({
                type: "error",
                description: "Failed to delete API configuration. check console for more details.",
            });
            console.error("Error deleting API configuration:", error);
        } finally {
            setOpen(false);
            setDeleting(false);
        }
    }
    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger>
                <Button
                    onClick={() => setOpen(true)}
                    variant="outline"
                    className="inline-flex items-center justify-center gap-2 h-10 px-3.5 rounded-lg border-red-200 bg-white text-red-600 text-sm font-medium hover:bg-red-50 hover:text-red-600 hover:border-red-300 transition-colors shadow-sm whitespace-nowrap cursor-pointer"
                >
                    <Trash2 size={16} />
                    Delete API
                </Button>
            </AlertDialogTrigger>

            <AlertDialogContent className="sm:max-w-110 p-2 overflow-hidden gap-0">
                {/* Header */}
                <AlertDialogHeader className="p-6 pb-3 border-b border-gray-100">
                    <div
                        className="h-10 w-10 rounded-xl bg-red-50
                        flex items-center justify-center mb-3"
                    >
                        <AlertTriangle size={20} className="text-red-600" />
                    </div>

                    <AlertDialogTitle className="text-lg font-bold tracking-tight text-gray-900">Delete API Configuration?</AlertDialogTitle>

                    <AlertDialogDescription className="text-sm text-gray-500 leading-relaxed">
                        Are you sure you want to delete this API configuration? This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>

                {/* Footer */}
                <AlertDialogFooter className="p-6 pt-2 flex flex-row items-center gap-2">
                    <AlertDialogCancel
                        disabled={deleting}
                        className={`flex-1 mt-0 h-10 rounded-lg bg-black text-white hover:bg-gray-700 hover:text-white cursor-pointer ${deleting ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                        Cancel
                    </AlertDialogCancel>

                    <AlertDialogAction
                        onClick={handleDelete}
                        disabled={deleting}
                        className={`flex-1 h-10 rounded-lg bg-white border border-red-200 text-red-600 text-sm gap-2 shadow-sm hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-colors cursor-pointer ${deleting ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                        {deleting ? (
                            <>
                                <LoaderCircle className="animate-spin" />
                            </>
                        ) : (
                            <>
                                <Trash2 size={15} />
                                Delete API
                            </>
                        )}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
