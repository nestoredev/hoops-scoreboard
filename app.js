// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, query, orderBy, limit, addDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// TODO: Replace the following with your app's Firebase project configuration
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
const scoresCol = collection(db, "highscores");

// 1. Listen for Realtime Updates
// We query the top 10 scores, ordered by score descending
const q = query(scoresCol, orderBy("score", "desc"), limit(10));

const tableBody = document.getElementById("leaderboard-body");

onSnapshot(q, (snapshot) => {
    tableBody.innerHTML = ""; // Clear current list
    let rank = 1;

    snapshot.forEach((doc) => {
        const data = doc.data();
        const row = `
            <tr>
                <td>${rank}</td>
                <td>${data.name}</td>
                <td>${data.score}</td>
            </tr>
        `;
        tableBody.innerHTML += row;
        rank++;
    });

    // Fill empty slots if less than 10 scores exist
    while(rank <= 10) {
        tableBody.innerHTML += `<tr><td>${rank}</td><td>---</td><td>000</td></tr>`;
        rank++;
    }
});

// 2. Handle Form Submission
const form = document.getElementById("score-form");

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const nameInput = document.getElementById("username");
    const scoreInput = document.getElementById("userscore");

    const name = nameInput.value.toUpperCase();
    const score = parseInt(scoreInput.value);

    if(!name || !score) return;

    try {
        await addDoc(scoresCol, {
            name: name,
            score: score,
            timestamp: Date.now() // Good for sorting ties later if needed
        });
        
        // Reset form
        nameInput.value = "";
        scoreInput.value = "";
        alert("SCORE SUBMITTED!");
    } catch (e) {
        console.error("Error adding document: ", e);
        alert("Error saving score. Check console.");
    }
});
