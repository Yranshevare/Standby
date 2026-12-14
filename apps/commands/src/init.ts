import { mkdir, writeFile } from "node:fs/promises";

import { DUMMY_PATH, CONFIG_PATH, REST_PATH, GET_PATH, POST_PATH, PUT_PATH, PATCH_PATH, DELETE_PATH } from "@workspace/util/constant";

async function initStandby() {
    const files = [CONFIG_PATH, GET_PATH, POST_PATH, PUT_PATH, PATCH_PATH, DELETE_PATH];

    await mkdir(DUMMY_PATH, { recursive: true });
    await mkdir(REST_PATH, { recursive: true });

    for (const file of files) {
        try {
            await writeFile(file, "", { flag: "wx" });
            console.log(`  + Created ${file}`);
        } catch (error: any) {
            if (error.code === "EEXIST") {
                console.log(`  - Skipped ${file}`);
            } else {
                throw error;
            }
        }
    }

    console.log("\nStandby initialization completed!");
}

export default initStandby;
