import { existsSync, readFileSync, writeFileSync } from "node:fs";

const secrets = [process.env.TRELLO_KEY, process.env.TRELLO_TOKEN]
  .filter(Boolean)
  .flatMap((value) => [value, encodeURIComponent(value)]);

for (const file of process.argv.slice(2)) {
  if (!existsSync(file)) continue;

  let content = readFileSync(file, "utf8");
  for (const secret of secrets) {
    content = content.split(secret).join("[REDACTED]");
  }
  content = content.replace(
    /([?&](?:key|token)=)[^&"'\s<]+/gi,
    "$1[REDACTED]"
  );
  writeFileSync(file, content, "utf8");
}
