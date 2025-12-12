
      fetch('/api/visitor')
        .then(res => res.json())
        .then(data => {
          document.getElementById("visitor-count").textContent = data.visitors.toLocaleString();
        })
        .catch(() => {
          document.getElementById("visitor-count").textContent = "N/A";
        });
    