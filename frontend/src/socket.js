// socket.js
import { io } from "socket.io-client";

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io("http://localhost:5001", {
      autoConnect:false,
    });

    console.log("✅ Socket created");
  } else {
    console.log("♻️ Using existing socket");
  }
  return socket;
}
