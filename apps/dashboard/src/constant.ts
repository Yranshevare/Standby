import { DELETE_PATH, GET_PATH, PATCH_PATH, POST_PATH, PUT_PATH } from "@workspace/util/constant";
import { Method } from "./type";

export const methods: Method[] = ["get", "post", "put", "patch", "delete"];

export const path = {
    GET: GET_PATH,
    POST: POST_PATH,
    PUT: PUT_PATH,
    PATCH: PATCH_PATH,
    DELETE: DELETE_PATH,
}