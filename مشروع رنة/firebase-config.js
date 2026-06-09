import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyC2drq2rp6pGyoJ6FF9aCLfZ2yoaHD3j8E",
  authDomain: "ranah-7bff4.firebaseapp.com",
  databaseURL: "https://ranah-7bff4-default-rtdb.firebaseio.com",
  projectId: "ranah-7bff4",
  storageBucket: "ranah-7bff4.appspot.com",
  messagingSenderId: "589649562058",
  appId: "1:589649562058:web:4c010d55736672c3e3e733"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

export { auth, db };