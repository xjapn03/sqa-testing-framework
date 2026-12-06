import { pathToFileURL } from "node:url";

export function computeShard(nodeIndex, nodeTotal) {
  const shard = Number(nodeIndex);
  const total = Number(nodeTotal);

  if (!Number.isInteger(total) || total < 1) {
    throw new Error(`CI_NODE_TOTAL invalido: ${nodeTotal}`);
  }

  if (!Number.isInteger(shard) || shard < 1 || shard > total) {
    throw new Error(`CI_NODE_INDEX=${nodeIndex} fuera de rango 1..${total}`);
  }

  return { shard, total, shardIndex: shard - 1 };
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  try {
    const { shard, total, shardIndex } = computeShard(
      process.env.CI_NODE_INDEX,
      process.env.CI_NODE_TOTAL
    );
    console.log(`SHARD=${shard}`);
    console.log(`SHARD_INDEX=${shardIndex}`);
    console.log(`TOTAL=${total}`);
  } catch (error) {
    console.error(`[shard] ${error.message}`);
    process.exit(1);
  }
}
