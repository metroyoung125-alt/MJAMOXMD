
    const songInput = document.getElementById("songQuery");
    const clearInputButton = document.getElementById("clearInputButton");
    const clearResultsButton = document.getElementById("clearResultsBtn");
    const form = document.getElementById("musicForm");
    const statusDiv = document.getElementById("status");
    const progressBar = document.getElementById("progressBar");
    const progressFill = document.getElementById("progressFill");
    const progressText = document.getElementById("progressText");

    // Show/hide clear input button based on input
    songInput.addEventListener("input", () => {
      clearInputButton.style.display = songInput.value ? "flex" : "none";
    });

    // Clear input when clear input button is clicked
    clearInputButton.addEventListener("click", () => {
      songInput.value = "";
      clearInputButton.style.display = "none";
      songInput.focus(); // Return focus to input after clearing
    });

    // Clear results when clear results button is clicked
    clearResultsButton.addEventListener("click", () => {
      statusDiv.innerHTML = "";
      progressFill.style.width = "0%";
      progressText.textContent = "0%";
      progressBar.style.display = "none"; // Hide progress bar when clearing
      songInput.value = ""; // Also clear the input field
      clearInputButton.style.display = "none";
      songInput.focus(); // Return focus to input
    });

    function animateProgress() {
      const fill = document.getElementById("progressFill");
      const text = document.getElementById("progressText");
      let percent = 0;
      const interval = setInterval(() => {
        percent += Math.random() * 7;
        if (percent >= 100) {
          percent = 100;
          clearInterval(interval);
        }
        fill.style.width = percent + "%";
        text.textContent = Math.round(percent) + "%";
      }, 100);
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const query = songInput.value.trim();
      const status = document.getElementById("status");
      const fill = document.getElementById("progressFill");
      const text = document.getElementById("progressText");
      
      // Reset progress bar
      fill.style.width = "0%";
      text.textContent = "0%";
      progressBar.style.display = "block"; // Show progress bar when starting

      if (!query) {
        status.textContent = "🎵 Please enter a song name.";
        return;
      }

      animateProgress();
      status.textContent = "🎧 Searching for the track...";

      try {
        const res = await fetch(`/api/download?query=${encodeURIComponent(query)}`);
        const data = await res.json();
        console.log("🔍 API response:", data);

        if (data.error) {
          status.textContent = `💥 Error: ${data.error}`;
        } else if (data.downloadUrl) {
          status.innerHTML = `
            <img src="${data.thumbnail}" alt="Thumbnail" /><br>
            🎶 Found: <strong>${data.title}</strong><br>
            <audio controls>
              <source src="${data.downloadUrl}" type="audio/mpeg">
              Your browser does not support the audio element.
            </audio><br>
            <a class="download-link" href="${data.downloadUrl}" download>📥 Download MP3</a>
          `;
        } else {
          status.textContent = "💥 No download link found.";
        }
      } catch (err) {
        console.error("❌ Fetch error:", err);
        status.textContent = "💥 Failed to fetch track.";
      }
    });

    async function loadTrending() {
      try {
        const res = await fetch("/api/trending");
        const data = await res.json();
        if (data.trending?.length) {
          document.getElementById("trending").innerHTML = `
            🔥 Trending Searches:<br>
            ${data.trending.map(q => `<span>${q}</span>`).join("")}
          `;
        }
      } catch (err) {
        console.warn("Could not load trending queries.");
      }
    }

    // Initially hide progress bar
    document.getElementById("progressBar").style.display = "none";

    loadTrending();
  