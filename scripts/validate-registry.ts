/** Validates the source registry without writing anything. Used in CI. */
import { buildRegistry, checkImmutability, readLock } from "./lib/registry-build";

try {
  const { items } = await buildRegistry();
  const { errors } = checkImmutability(items, await readLock());
  if (errors.length) throw new Error(errors.join("\n"));
  console.log(`Registry valid: ${items.length} items`);
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
