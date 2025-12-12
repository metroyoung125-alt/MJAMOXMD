
    function copy(btn) {
      const commandElement = btn.parentElement;
      const codeElement = commandElement.querySelector("code");
      // Remove the prompt symbol before copying
      const codeText = codeElement.innerText.replace(/^> /, '');
      navigator.clipboard.writeText(codeText).then(() => {
        const originalText = btn.innerText;
        btn.innerText = "COPIED!";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.innerText = originalText;
          btn.classList.remove("copied");
        }, 2000);
      }).catch(err => {
        console.error('Failed to copy: ', err);
        btn.innerText = "ERROR!";
        setTimeout(() => {
          btn.innerText = "COPY";
        }, 2000);
      });
    }

    // Add subtle background animation
    document.addEventListener('DOMContentLoaded', () => {
      const body = document.body;
      let hue = 0;
      setInterval(() => {
        hue = (hue + 0.1) % 360;
        body.style.backgroundImage = `
          radial-gradient(circle at 10% 20%, hsla(${(hue + 240) % 360}, 50%, 20%, 0.15) 0%, transparent 20%),
          radial-gradient(circle at 90% 80%, hsla(${(hue + 300) % 360}, 50%, 20%, 0.15) 0%, transparent 20%)
        `;
      }, 100);
    });
  