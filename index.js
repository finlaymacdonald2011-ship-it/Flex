const http = require("http");
const path = require("path");
const express = require("express");
const { createBareServer } = require("@tomphttp/bare-server-node");

const app = express();
const bareServer = createBareServer("/bare/");
const PORT = process.env.PORT || 3000;

// Serve static files from public/
app.use(express.static(path.join(__dirname, "public"), {
  setHeaders: (res) => {
    // Required for service workers to function
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
  }
}));

// Serve UV bundle files from node_modules
app.use("/uv/", express.static(
  path.join(__dirname, "node_modules/@titaniumnetwork-dev/ultraviolet/dist")
));

app.use("/baremux/", express.static(
  path.join(__dirname, "node_modules/@mercuryworkshop/bare-mux/dist")
));

// Catch-all: serve index.html for client-side routing
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Create HTTP server and handle bare requests
const server = http.createServer((req, res) => {
  if (bareServer.shouldRoute(req)) {
    bareServer.routeRequest(req, res);
  } else {
    app(req, res);
  }
});

server.on("upgrade", (req, socket, head) => {
  if (bareServer.shouldRoute(req)) {
    bareServer.routeUpgrade(req, socket, head);
  } else {
    socket.destroy();
  }
});

server.listen(PORT, () => {
  console.log(`Flex Proxy running on port ${PORT}`);
});
