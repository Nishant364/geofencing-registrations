// Firebase Setup
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Firebase Configuration
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ✅ Old Venue Coordinates
const allowedLat = 28.6514708;
const allowedLng = 77.3707873;
const allowedRadius = 100; // meters

const statusText = document.getElementById("status");
const registerBtn = document.getElementById("registerBtn");
registerBtn.disabled = true;

// 🎯 Watch user location in real-time
navigator.geolocation.watchPosition(checkLocation, showError, {
  enableHighAccuracy: true,
  maximumAge: 0,
  timeout: 30000,
});

// Location Checker
function checkLocation(position) {
  const userLat = position.coords.latitude;
  const userLng = position.coords.longitude;
  const distance = getDistance(userLat, userLng, allowedLat, allowedLng);

  if (distance <= allowedRadius) {
    statusText.innerText = "✅ You are at the venue. You can register.";
    registerBtn.disabled = false;
  } else {
    statusText.innerText = "❌ You are NOT at the venue.";
    registerBtn.disabled = true;
  }
}

// Distance Calculation
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) ** 2 +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Register Handler
registerBtn.addEventListener("click", async () => {
  const name = prompt("Enter your name:");
  const rollNumber = prompt("Enter your roll number:");

  if (!name || !rollNumber) {
    alert("Please fill in all fields.");
    return;
  }

  try {
    await addDoc(collection(db, "registrations"), {
      name: name.trim(),
      rollNumber: rollNumber.trim(),
      timestamp: new Date().toISOString()
    });
    alert("✅ Registration successful!");
  } catch (err) {
    console.error("Error:", err);
    alert("❌ Registration failed.");
  }
});

// Location Errors
function showError(error) {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      statusText.innerText = "❌ Location access denied.";
      break;
    case error.POSITION_UNAVAILABLE:
      statusText.innerText = "❌ Location unavailable.";
      break;
    case error.TIMEOUT:
      statusText.innerText = "⏳ Location request timed out.";
      break;
    default:
      statusText.innerText = "❌ Unknown error.";
  }
}