// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, query, orderBy, limit, addDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// TODO: Replace the following with your app's Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyAtTb5xTNfzJS1lkc-lwtq2aTa0KvFJtPE",
  authDomain: "hoops-scoreboard-62f52.firebaseapp.com",
  projectId: "hoops-scoreboard-62f52",
  storageBucket: "hoops-scoreboard-62f52.firebasestorage.app",
  messagingSenderId: "995380557125",
  appId: "1:995380557125:web:dc49b200b609a924a83a2c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const scoresCol = collection(db, "highscores");

// 1. Listen for Realtime Updates
const q = query(scoresCol, orderBy("score", "desc"), limit(10));
const tableBody = document.getElementById("leaderboard-body");

onSnapshot(q, (snapshot) => {
    tableBody.innerHTML = ""; // Clear list
    let rank = 1;

    snapshot.forEach((documentSnapshot) => {
        const data = documentSnapshot.data();
        const docId = documentSnapshot.id; // We need this ID to delete it later

        const row = document.createElement("tr");
        
        row.innerHTML = `
            <td class="rank-cell">${rank}</td>
            <td class="name-cell">${data.name}</td>
            <td class="score-cell">${data.score}</td>
            <td style="text-align: center;">
                <button class="delete-btn" data-id="${docId}">✕</button>
            </td>
        `;

        tableBody.appendChild(row);
        rank++;
    });

    // Fill empty slots (Optional visual polish)
    while(rank <= 10) {
        const emptyRow = document.createElement("tr");
        emptyRow.innerHTML = `
            <td class="rank-cell" style="opacity:0.3">${rank}</td>
            <td class="name-cell" style="opacity:0.3">---</td>
            <td class="score-cell" style="opacity:0.3">000</td>
            <td></td>
        `;
        tableBody.appendChild(emptyRow);
        rank++;
    }

    // Attach click listeners to all new delete buttons
    document.querySelectorAll(".delete-btn").forEach(btn => {
        btn.addEventListener("click", handleDelete);
    });
});

// 2. Handle Delete
async function handleDelete(e) {
    const id = e.currentTarget.getAttribute("data-id");
    if(confirm("Delete this score?")) {
        try {
            await deleteDoc(doc(db, "highscores", id));
        } catch(error) {
            console.error("Error removing:", error);
            alert("Could not delete. Check console.");
        }
    }
}

// 3. Handle Add Score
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
            timestamp: Date.now()
        });
        nameInput.value = "";
        scoreInput.value = "";
    } catch (e) {
        console.error("Error adding:", e);
    }
});
