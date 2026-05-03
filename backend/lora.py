import meshtastic.serial_interface
from pubsub import pub
import socket
import json
import sys

# 🔗 Connect to LoRa device via USB
interface = meshtastic.serial_interface.SerialInterface()

print("🚀 LoRa Listener Started...")

# 🔌 UDP socket to Node backend
sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)

# 📡 RECEIVE FROM LoRa
def onReceive(packet, interface):
    try:
        if 'decoded' in packet and 'text' in packet['decoded']:
            text = packet['decoded']['text']
            node = packet['fromId']

            print(f"MSG:{node}:{text}", flush=True)

            # 🔥 Send to backend (keeps UI working)
            data = {
                "node": node,
                "text": text
            }

            sock.sendto(json.dumps(data).encode(), ("127.0.0.1", 5002))

    except Exception as e:
        print("Error:", e, flush=True)

pub.subscribe(onReceive, "meshtastic.receive")

# 🔥 SEND TO LoRa (Mac → Mobile FIX)
while True:
    try:
        line = sys.stdin.readline().strip()

        if not line:
            continue

        # Expected format: nodeId:text
        parts = line.split(":", 1)

        if len(parts) != 2:
            continue

        nodeId, text = parts

        print(f"📤 Sending to {nodeId}: {text}", flush=True)

        # 🔥 Send message (broadcast for now)
        interface.sendText(text)

        # 👉 OPTIONAL (later upgrade):
        # interface.sendText(text, destinationId=nodeId)

    except Exception as e:
        print("Send Error:", e, flush=True)