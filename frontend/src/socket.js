// src/redux/socket.js
import { io } from "socket.io-client";

let socket;

export const getSocket = () => {
  if (!socket) {
    socket = io("http://localhost:5001", { autoConnect: false }); // don't auto-connect immediately
  }
  return socket;
};
