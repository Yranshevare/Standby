export default async function client() {
    console.log("Starting dashboard client...");

    const proc = Bun.spawn(["bun", "run", "dev"], {
        cwd: "apps/dashboard",
        stdin: "inherit",
        stdout: "inherit",
        stderr: "inherit",
    });

    process.exitCode = await proc.exited;
}
