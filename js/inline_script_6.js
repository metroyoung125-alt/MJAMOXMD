
    // Auto-focus input on desktop, but *not* on mobile (prevents unwanted keyboard pop-up)
    document.addEventListener('DOMContentLoaded', () => {
      if (!/Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
        document.getElementById('mediaUrl').focus();
      }
    });

    async function fetchMedia() {
      const urlInput = document.getElementById("mediaUrl");
      const url = urlInput.value.trim();
      const platform = document.getElementById("platform").value;
      const outputDiv = document.getElementById("output");
      
      if (!url) {
        // Highlight input on error
        urlInput.style.borderColor = 'var(--error)';
        setTimeout(() => urlInput.style.borderColor = 'var(--border)', 2000);
        outputDiv.innerHTML = `<div class="status error">⚠️ Paste a link first.</div>`;
        return;
      }

      // Reset input style
      urlInput.style.borderColor = 'var(--border)';
      outputDiv.innerHTML = `<div class="status loading">🌀 Fetching... (may take 5-10s)</div>`;

      try {
        // Show loading state immediately
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

        const res = await fetch(`/api/${platform}?url=${encodeURIComponent(url)}`, {
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        const data = await res.json();

        if (data.error || !data.media) {
          outputDiv.innerHTML = `<div class="status error">❌ ${data.error || "Failed. Private/deleted?"}</div>`;
          return;
        }

        const mediaType = data.type;
        const mediaUrl = data.media;
        const meta = data.metadata || {};
        const platformNames = {
          tiktok: "TikTok",
          igdl: "Instagram",
          fb: "Facebook",
          pinterest: "Pinterest"
        };
        const source = platformNames[platform] || platform.toUpperCase();
        // Use timestamp + random to avoid filename collisions
        const filename = `trashcore-${Date.now()}-${Math.floor(Math.random()*1000)}.${mediaType === "video" ? "mp4" : "jpg"}`;

        let html = `
          <div class="media-card">
            <h2>✨ ${source} Media Ready</h2>
        `;

        if (mediaType === "video") {
          html += `<video controls preload="metadata" playsinline webkit-playsinline src="${mediaUrl}"></video>`;
          html += `<p class="tip">▶️ Tap to play. Tap ⋮ → Download (some browsers)</p>`;
        } else if (mediaType === "image") {
          html += `<img src="${mediaUrl}" alt="${source} content" decoding="async" loading="lazy" />`;
          html += `<p class="tip">📲 Long-press image → Save (iOS/Android)</p>`;
        }

        html += `
          <a href="${mediaUrl}" download="${filename}" class="download-btn">
            💾 Save to Device
          </a>
        `;

        if (meta && Object.keys(meta).length > 0) {
          html += `<div class="meta"><h3>🔍 Metadata</h3><ul>`;
          for (const [key, value] of Object.entries(meta)) {
            const cleanKey = key
              .replace(/([A-Z])/g, ' $1')
              .replace(/^./, str => str.toUpperCase())
              .replace(/Url/i, 'URL');
            // Truncate long values
            const displayValue = String(value).length > 80 
              ? String(value).substring(0, 77) + '...' 
              : value;
            html += `<li><strong>${cleanKey}:</strong> ${displayValue}</li>`;
          }
          html += `</ul></div>`;
        }

        html += `</div>`;
        outputDiv.innerHTML = html;

        // Scroll to result smoothly
        outputDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });

      } catch (err) {
        console.error("Fetch error:", err);
        if (err.name === 'AbortError') {
          outputDiv.innerHTML = `<div class="status error">⏱️ Timed out. Server busy? Try again.</div>`;
        } else {
          outputDiv.innerHTML = `<div class="status error">⚠️ Connection failed. Check Wi-Fi.</div>`;
        }
      }
    }
  