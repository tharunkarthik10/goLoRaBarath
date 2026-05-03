const { spawn } = require("child_process");

console.log("🚀 Node Listener Started...");

// start python script
const py = spawn("python3", ["lora.py"]);

// receive messages from python
py.stdout.on("data", (data) => {
  const message = data.toString().trim();

  if (message.startsWith("MSG:")) {
    const text = message.replace("MSG:", "");

    console.log("📩 LoRa Message:", text);

    // 🔥 NEXT: send to frontend (we'll do this next step)
  }
});

// errors
py.stderr.on("data", (err) => {
  console.error("❌ Python Error:", err.toString());
});