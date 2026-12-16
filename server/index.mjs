import { createServer } from "node:http";
import { handleApi } from "./catalog.mjs";

const port = Number(process.env.PORT) || 8787;

const server = createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = Buffer.concat(chunks).toString("utf8");
  const result = handleApi(req.method || "GET", req.url || "/", req.headers, body);
  if (!result) {
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "not-found" }));
    return;
  }
  res.writeHead(result.status, result.headers);
  res.end(result.status === 204 ? "" : JSON.stringify(result.body));
});

server.listen(port, () => {
  console.log(`catalog api on ${port}`);
});
