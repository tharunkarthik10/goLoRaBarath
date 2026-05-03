const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { spawn } = require("child_process");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

console.log("🚀 Backend started...");

// 🔥 START PYTHON PROCESS
const py = spawn("python3", ["./lora.py"]);

console.log("🐍 Python process started");

// 🔥 BUFFER (important for chunked stdout)
let buffer = "";

// 🔥 RECEIVE FROM PYTHON
py.stdout.on("data", (data) => {
  buffer += data.toString();

  // Split by new lines (handles multiple messages)
  const lines = buffer.split("\n");

  // Keep last incomplete line in buffer
  buffer = lines.pop();

  lines.forEach((line) => {
    line = line.trim();

    if (line.startsWith("MSG:")) {
      try {
        const payload = line.replace("MSG:", "");

        // ✅ SAFE SPLIT (handles ":" inside message)
        const firstColon = payload.indexOf(":");
        if (firstColon === -1) return;

        const nodeId = payload.substring(0, firstColon);
        const text = payload.substring(firstColon + 1);

        console.log("📡 LoRa Message:", nodeId, "→", text);

        // 🔥 SEND TO UI (NO CHANGE)
        io.emit("message", { nodeId, text });

      } catch (err) {
        console.error("⚠️ Parsing error:", err);
      }
    }
  });
});

// 🔥 ERROR HANDLING
py.stderr.on("data", (err) => {
  console.error("❌ Python Error:", err.toString());
});

// 🔥 PYTHON EXIT HANDLING
py.on("close", (code) => {
  console.log(`⚠️ Python process exited with code ${code}`);
});

// 🔥 SOCKET CONNECTION
io.on("connection", (socket) => {
  console.log("🌐 Client connected:", socket.id);

  // 📤 SEND MESSAGE TO LoRa
  socket.on("sendMessage", ({ text, nodeId }) => {
    try {
      console.log("📤 Sending:", nodeId, "→", text);

      if (py.stdin.writable) {
        py.stdin.write(`${nodeId}:${text}\n`);
      } else {
        console.error("❌ Python stdin not writable");
      }

    } catch (err) {
      console.error("❌ Send error:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("🔌 Client disconnected:", socket.id);
  });
});

// 🔥 START SERVER
server.listen(5001, () => {
  console.log("🌍 Server running at http://localhost:5001");
});