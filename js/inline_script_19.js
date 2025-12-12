
    // API Base
    const API_BASE = 'https://trashcore-pairing-3.onrender.com';
    const PAIR_URL = `${API_BASE}/code`;
    const PING_URL = `${API_BASE}/ping`;

    // DOM Elements
    const numberInput = document.getElementById('number');
    const submitBtn = document.getElementById('submit');
    const pairResultEl = document.getElementById('pair-result');
    const copyBtn = document.getElementById('copy-code');
    const batteryIcon = document.getElementById('battery-icon');
    const batteryLevel = document.getElementById('battery-level');

    // Stats UI
    const pingEl = document.getElementById('ping-val');
    const uptimeEl = document.getElementById('uptime-val');
    const statusIcon = document.getElementById('status-icon');
    const statusText = document.getElementById('status-text');
    const statusSub = document.getElementById('status-sub');
    const statsTime = document.getElementById('stats-time');

    // 🔹 Enhanced Copy Button
    copyBtn.onclick = async () => {
      const codeSpan = pairResultEl.querySelector('span[data-code]');
      if (!codeSpan) return;

      try {
        await navigator.clipboard.writeText(codeSpan.textContent.trim());

        copyBtn.classList.add('success');
        copyBtn.innerHTML = `<i class="fas fa-check"></i> <span>COPIED!</span>`;

        setTimeout(() => {
          copyBtn.classList.remove('success');
          copyBtn.innerHTML = `<i class="fas fa-copy"></i> <span>COPY CODE</span>`;
        }, 2000);
      } catch {
        alert('Copy failed — please copy manually.');
      }
    };

    // 🔹 Pairing
    submitBtn.onclick = async () => {
      const num = numberInput.value.trim().replace(/\D/g, '');
      if (!num) return showError('⚠️ Enter number (digits only)');
      if (num.length < 9) return showError('❌ Min 9 digits');

      submitBtn.disabled = true;
      showInfo('⏳ Requesting code…');
      copyBtn.style.display = 'none';

      try {
        const res = await axios.get(`${PAIR_URL}?number=${num}`, { timeout: 10000 });
        const code = res.data?.code;
        if (!code) throw new Error();

        pairResultEl.innerHTML = `
          <span style="color:var(--highlight); font-weight:600;">CODE:</span>
          <span data-code style="color:white; margin-left:0.5rem; letter-spacing:1px;">${code}</span>
        `;

        // ✅ Show copy button & update album art
        copyBtn.style.display = 'inline-flex';

        // Update album art with new code
        const currentTrack = tracks[currentPlaylistIndex];
        renderAlbumArt(currentTrack.title, code);
      } catch (err) {
        let msg = '❌ Failed to get code';
        if (err.code === 'ECONNABORTED') msg = '⏱️ Timed out';
        else if (err.response?.status === 429) msg = '⏱️ Too many requests';
        else if (!err.response) msg = '🌐 Network/CORS error';
        showError(msg);
      } finally {
        submitBtn.disabled = false;
      }
    };

    function showError(msg) { pairResultEl.innerHTML = `<span style="color:var(--error);">${msg}</span>`; }
    function showInfo(msg) { pairResultEl.innerHTML = `<span style="color:var(--highlight);">${msg}</span>`; }

    // 🔹 Dynamic Album Art
    function renderAlbumArt(trackTitle, pairingCode = null) {
      const canvas = document.getElementById('album-art-canvas');
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // Gradient BG
      const grad = ctx.createRadialGradient(w/2, h/2, 10, w/2, h/2, w);
      grad.addColorStop(0, '#1a0a2e');
      grad.addColorStop(0.5, '#0a0a16');
      grad.addColorStop(1, '#000000');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Noise
      for (let i = 0; i < 200; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const alpha = Math.random() * 0.02;
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.fillRect(x, y, 1, 1);
      }

      // ♻️ Icon
      ctx.font = 'bold 80px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#00ffaa';
      ctx.fillText('♻️', w/2, h/2 - 60);

      // Title
      ctx.font = 'bold 32px "Segoe UI", system-ui';
      ctx.fillStyle = '#f0f4ff';
      ctx.fillText(trackTitle, w/2, h/2 + 20);

      // Subtitle
      ctx.font = '500 18px "Segoe UI"';
      ctx.fillStyle = '#bb86fc';
      ctx.fillText('TRASHCORE • PAIRING', w/2, h/2 + 50);

      // Pairing code (if any)
      if (pairingCode) {
        ctx.font = '600 16px monospace';
        ctx.fillStyle = 'rgba(3,218,198,0.8)';
        ctx.fillText(`CODE: ${pairingCode}`, w/2, h/2 + 85);
      }

      // Border
      ctx.strokeStyle = 'rgba(100,247,255,0.2)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.setLineDash([]);
    }

    // 🔹 Now Playing Toast
    function showNowPlaying(title) {
      const toast = document.getElementById('now-playing-toast');
      const toastText = document.getElementById('toast-text');
      toastText.textContent = `Now Playing: ${title}`;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // 🔹 Audio Player
    const audioEl = document.getElementById('audio');
    const playBtn = document.getElementById('play-btn');
    const playIconBig = document.getElementById('play-icon-big');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const loopBtn = document.getElementById('loop-btn');
    const shuffleBtn = document.getElementById('shuffle-btn');
    const volumeSlider = document.getElementById('volume-slider');
    const progressContainer = document.getElementById('progress-container');
    const progressBar = document.getElementById('progress-bar');
    const currentTimeEl = document.getElementById('current-time');
    const durationEl = document.getElementById('duration');
    const songSelect = document.getElementById('song-select');
    const togglePlaylistBtn = document.getElementById('toggle-playlist');
    const playlistEl = document.getElementById('playlist');
    const playlistItems = document.querySelectorAll('.playlist-item');

    let isShuffle = false;
    let isLoop = false;
    let currentPlaylistIndex = 0;

    const tracks = [
      { url: "https://files.catbox.moe/z6092u.mp3", title: "Make it dance", artist: "by Wizkid", duration: "2:38" },
      { url: "https://files.catbox.moe/6ofcuu.mp3", title: "Dreamers", artist: "by FIFA", duration: "4:15" },
      { url: "https://files.catbox.moe/8ti05k.mp3", title: "I'm in love", artist: "by Reggea", duration: "3:28" },
      { url: "https://files.catbox.moe/by95ja.mp3", title: "All i know", artist: "by YouTube", duration: "3:36" }
    ];

    function loadTrack(index) {
      const track = tracks[index];
      audioEl.src = track.url;
      document.getElementById('song-title').textContent = track.title;
      document.getElementById('song-artist').textContent = track.artist;
      document.title = `🎧 ${track.title} • Trashcore`;

      // Render dynamic art (with pairing code if exists)
      const codeSpan = pairResultEl.querySelector('span[data-code]');
      const pairingCode = codeSpan ? codeSpan.textContent.trim() : null;
      renderAlbumArt(track.title, pairingCode);

      songSelect.value = track.url;
      playlistItems.forEach((item, i) => {
        item.classList.toggle('active', i === index);
      });

      progressBar.style.width = '0%';
      currentTimeEl.textContent = '0:00';
      durationEl.textContent = track.duration || '0:00';

      showNowPlaying(track.title);
    }

    loadTrack(0);

    playBtn.onclick = () => {
      if (audioEl.paused) {
        audioEl.play().catch(e => {
          showError('▶️ Click page first to enable audio, then try again.');
        });
        playIconBig.className = 'fas fa-pause';
      } else {
        audioEl.pause();
        playIconBig.className = 'fas fa-play';
      }
    };

    prevBtn.onclick = () => {
      currentPlaylistIndex = isShuffle ? Math.floor(Math.random() * tracks.length) : Math.max(0, currentPlaylistIndex - 1);
      loadTrack(currentPlaylistIndex);
      audioEl.play();
      playIconBig.className = 'fas fa-pause';
    };

    nextBtn.onclick = () => {
      currentPlaylistIndex = isShuffle ? Math.floor(Math.random() * tracks.length) : Math.min(tracks.length - 1, currentPlaylistIndex + 1);
      loadTrack(currentPlaylistIndex);
      audioEl.play();
      playIconBig.className = 'fas fa-pause';
    };

    loopBtn.onclick = () => {
      isLoop = !isLoop;
      audioEl.loop = isLoop;
      loopBtn.style.color = isLoop ? '#00ffaa' : '';
      loopBtn.querySelector('i').style.opacity = isLoop ? 1 : 0.6;
    };

    shuffleBtn.onclick = () => {
      isShuffle = !isShuffle;
      shuffleBtn.style.color = isShuffle ? '#ff4500' : '';
      shuffleBtn.querySelector('i').style.opacity = isShuffle ? 1 : 0.6;
    };

    volumeSlider.oninput = () => { audioEl.volume = volumeSlider.value; };

    progressContainer.onclick = (e) => {
      const width = progressContainer.clientWidth;
      const clickX = e.offsetX;
      const duration = audioEl.duration || 1;
      audioEl.currentTime = (clickX / width) * duration;
    };

    audioEl.ontimeupdate = () => {
      const currentTime = audioEl.currentTime;
      const duration = audioEl.duration || 0;
      const progressPercent = duration ? (currentTime / duration) * 100 : 0;
      progressBar.style.width = `${progressPercent}%`;

      const ct = formatTime(currentTime);
      const dur = formatTime(duration);
      currentTimeEl.textContent = ct;
      if (duration > 0) durationEl.textContent = dur;
    };

    function formatTime(seconds) {
      const m = Math.floor(seconds / 60);
      const s = Math.floor(seconds % 60);
      return `${m}:${s.toString().padStart(2, '0')}`;
    }

    songSelect.onchange = () => {
      const url = songSelect.value;
      const index = tracks.findIndex(t => t.url === url);
      if (index !== -1) {
        currentPlaylistIndex = index;
        loadTrack(index);
        if (!audioEl.paused) audioEl.play();
      }
    };

    playlistItems.forEach((item, index) => {
      item.onclick = () => {
        currentPlaylistIndex = index;
        loadTrack(index);
        audioEl.play();
        playIconBig.className = 'fas fa-pause';
      };
    });

    togglePlaylistBtn.onclick = () => {
      playlistEl.classList.toggle('show');
      togglePlaylistBtn.textContent = playlistEl.classList.contains('show') ? '🔺 Hide Playlist' : '📜 Show Playlist';
    };

    audioEl.onended = () => {
      if (isLoop) {
        audioEl.currentTime = 0;
        audioEl.play();
      } else {
        currentPlaylistIndex = isShuffle
          ? Math.floor(Math.random() * tracks.length)
          : Math.min(tracks.length - 1, currentPlaylistIndex + 1);
        loadTrack(currentPlaylistIndex);
        setTimeout(() => audioEl.play(), 100);
      }
      playIconBig.className = 'fas fa-pause';
    };

    // 🔹 Battery
    async function initBattery() {
      if (!navigator.getBattery) return batteryLevel.textContent = 'N/A';
      try {
        const battery = await navigator.getBattery();
        const update = () => {
          const pct = Math.round(battery.level * 100);
          batteryLevel.textContent = `${pct}%`;
          let icon = 'battery-empty';
          if (pct > 80) icon = 'battery-full';
          else if (pct > 60) icon = 'battery-three-quarters';
          else if (pct > 40) icon = 'battery-half';
          else if (pct > 20) icon = 'battery-quarter';
          batteryIcon.className = `fas fa-${icon}`;
          if (battery.charging) {
            batteryIcon.className += ' fa-bolt';
            batteryIcon.style.color = '#00ffaa';
          } else batteryIcon.style.color = '';
        };
        battery.addEventListener('levelchange', update);
        battery.addEventListener('chargingchange', update);
        update();
      } catch { batteryLevel.textContent = 'N/A'; }
    }

    // 🔹 Stats
    async function fetchStats() {
      try {
        const t0 = performance.now();
        const res = await axios.get(PING_URL, { timeout: 5000 });
        const pingMs = Math.round(performance.now() - t0);
        const { uptime, status, timestamp } = res.data;

        pingEl.textContent = `${pingMs} ms`;
        if (pingMs < 100) pingEl.style.color = '#00ffaa';
        else if (pingMs < 300) pingEl.style.color = '#ffaa00';
        else pingEl.style.color = '#ff5555';

        const parts = [];
        if (uptime.hours > 0) parts.push(`${uptime.hours}h`);
        if (uptime.minutes > 0) parts.push(`${uptime.minutes}m`);
        if (parts.length === 0) parts.push(`${uptime.seconds}s`);
        uptimeEl.textContent = parts.join(' ');

        if (status === 'active') {
          statusIcon.textContent = '🟢';
          statusText.textContent = 'Active';
          statusText.style.color = '#00ffaa';
          statusSub.textContent = 'Server running';
        } else {
          statusIcon.textContent = '🔴';
          statusText.textContent = 'Inactive';
          statusText.style.color = '#ff5555';
          statusSub.textContent = 'Backend down';
        }

        statsTime.textContent = new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      } catch (err) {
        pingEl.textContent = '— ms';
        uptimeEl.textContent = '—';
        statusIcon.textContent = '❌';
        statusText.textContent = 'Offline';
        statusText.style.color = '#ff5555';
        statusSub.textContent = 'No response';
        statsTime.textContent = '—';
      }
    }

    // 🔹 Init
    document.addEventListener('DOMContentLoaded', () => {
      initBattery();
      fetchStats();
      setInterval(fetchStats, 30000);
    });
  