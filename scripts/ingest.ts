import { ingestEnabledSources } from "../src/server/ingest";

async function main(): Promise<void> {
  const force = process.argv.includes("--force") || process.argv.includes("-f");
  const sourceArg = process.argv.find((arg) => arg.startsWith("--source="));
  const sourceId = sourceArg ? sourceArg.replace("--source=", "") : undefined;

  const summary = await ingestEnabledSources({
    force: force || !sourceId,
    sourceId,
  });

  console.log(JSON.stringify(summary, null, 2));

  const failed = summary.results.filter((result) => result.status === "failed");
  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("Ingestion failed", error);
  process.exit(1);
});
