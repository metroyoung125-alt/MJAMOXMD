
  const API_URL = "https://registration-backend-d7r8.onrender.com";

  async function registerNumber() {
    const num = document.getElementById("number").value.trim();
    const resultBox = document.getElementById("resultBox");
    const resultText = document.getElementById("resultText");
    const verifyBtn = document.getElementById("verifyBtn");

    if (!num || num.length < 6) {
      alert("⚠️ Enter a valid number with country code (e.g., +254712345678)");
      return;
    }

    resultBox.style.display = "block";
    resultText.innerHTML = `<div class="loading"></div> Processing your request...`;

    try {
      const res = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: num })
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();

      if (!data.status) {
        resultText.innerHTML = `<span style="color:var(--error); font-weight:600;">❌ ${data.msg}</span>`;
        verifyBtn.style.display = "none";
        return;
      }

      resultText.innerHTML = `
        <span style="color:var(--success); font-weight:700;">✔ Success!</span><br><br>
        Your unique <b>Trash-Key</b>:<br>
        <span class="key">${data.key}</span><br>
        <small>📋 Copy & save this — you’ll need it to pair with the bot.</small>
      `;

      verifyBtn.style.display = "block";
      verifyBtn.onclick = () => {
        window.location.href = `${API_URL}/verify/${data.key}`;
      };

    } catch (e) {
      console.error("Registration error:", e);
      resultText.innerHTML = `<span style="color:var(--error); font-weight:600;">❌ Connection failed</span><br><small>Check network or try again.</small>`;
      verifyBtn.style.display = "none";
    }
  }

  /* ⭐ NEW REGENERATE KEY FUNCTION */
  async function regenerateKey() {
    const num = document.getElementById("number").value.trim();
    const resultBox = document.getElementById("resultBox");
    const resultText = document.getElementById("resultText");
    const verifyBtn = document.getElementById("verifyBtn");

    if (!num) {
      alert("Enter the number used before.");
      return;
    }

    resultBox.style.display = "block";
    resultText.innerHTML = `<div class="loading"></div> Checking...`;

    try {
      const res = await fetch(`${API_URL}/regenerate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: num })
      });

      const data = await res.json();

      if (!data.status) {
        resultText.innerHTML = `<span style="color:var(--error); font-weight:600;">❌ ${data.msg}</span>`;
        verifyBtn.style.display = "none";
        return;
      }

      resultText.innerHTML = `
        <span style="color:var(--success); font-weight:700;">✔ New Key Generated!</span><br><br>
        Your new <b>Trash-Key</b>:<br>
        <span class="key">${data.key}</span><br>
        <small>📋 Save this one carefully!</small>
      `;

      verifyBtn.style.display = "block";
      verifyBtn.onclick = () => window.location.href = `${API_URL}/verify/${data.key}`;

    } catch (e) {
      resultText.innerHTML = `<span style="color:var(--error); font-weight:600;">❌ Server offline</span>`;
      verifyBtn.style.display = "none";
    }
  }

  async function loadStats() {
    const statsBox = document.getElementById("statsBox");
    const statsText = document.getElementById("statsText");

    try {
      const res = await fetch(`${API_URL}/stats`);
      const data = await res.json();

      if (data.status) {
        statsBox.style.display = "block";
        statsText.innerHTML = `
          <b>Users:</b> ${data.total}<br>
          <b>✅ Verified:</b> <span style="color:var(--success);">${data.verified}</span><br>
          <b>⏳ Pending:</b> <span style="color:var(--error);">${data.nonVerified}</span>
        `;
      } else {
        statsText.textContent = "Unavailable";
      }
    } catch (e) {
      statsText.textContent = "Offline";
    }
  }

  document.addEventListener('DOMContentLoaded', loadStats);
