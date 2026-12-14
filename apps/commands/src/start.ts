export default async function start() {
    console.log("Starting API server...");

    const proc = Bun.spawn(["bun", "run", "dev"], {
        cwd: "apps/api",
        stdin: "inherit",
        stdout: "inherit",
        stderr: "inherit",
    });

    process.exitCode = await proc.exited;
}
