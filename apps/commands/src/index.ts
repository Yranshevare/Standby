import client from "./client";
import initStandby from "./init";
import start from "./start";

const defaultText = `
Standby CLI

Usage:
  bun run standby <command>

Commands:
  start    Start API server
  client   Start dashboard client
  init     Initialize the .standby directory
`;

async function main() {
    try {
        const [command] = process.argv.slice(2);

        switch (command) {
            case "start": {
                await start();
                break;
            }
            case "client": {
                await client();
                break;
            }
            case "init":
                await initStandby();
                break;
            default:
                console.log(defaultText);
                break;
        }
    } catch (error) {
        console.log("error",error);
    }
}

main().catch((error) => {
    console.error("Standby CLI failed:", error);
    process.exit(1);
});
