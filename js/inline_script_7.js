
    // Constants
    const STORAGE_KEY = 'drexter_chat_history';
    const MAX_HISTORY = 50; // Maximum number of messages to store
    
    // ===== SESSION MANAGEMENT =====
    const SESSIONS_KEY = 'drexter_chat_sessions';
    const CURRENT_SESSION_ID_KEY = 'drexter_current_session_id';

    // Session structure:
    // {
    //   id: 'sess_123',
    //   title: 'How to build a bot?',
    //   model: 'copilot',
    //   created: '2025-11-16T10:30:00Z',
    //   updated: '2025-11-16T10:35:00Z',
    //   messages: [ ... ]  // full chatHistory array
    // }

    let sessions = [];
    let currentSessionId = null;

    // DOM Elements
    const modelMenu = document.getElementById('model-menu');
    const hamburgerMenu = document.getElementById('hamburger-menu');
    const modelOptions = document.querySelectorAll('.model-option');
    const chatBox = document.getElementById('chat-box');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    
    // State
    let currentModel = 'copilot';
    let chatHistory = [];

    // Load sessions from localStorage
    function loadSessions() {
      const saved = localStorage.getItem(SESSIONS_KEY);
      sessions = saved ? JSON.parse(saved) : [];
      
      // Ensure at least one session exists
      if (sessions.length === 0) {
        createNewSession();
      } else {
        // Load last active session or fallback to first
        currentSessionId = localStorage.getItem(CURRENT_SESSION_ID_KEY) || sessions[0].id;
        loadSession(currentSessionId);
      }
      renderSessionList();
    }

    // Save sessions to localStorage
    function saveSessions() {
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    }

    // Create a new session
    function createNewSession() {
      const newSession = {
        id: 'sess_' + Date.now().toString(36),
        title: 'New Chat',
        model: currentModel,
        created: getCurrentTimestamp(),
        updated: getCurrentTimestamp(),
        messages: []
      };
      
      sessions.unshift(newSession); // add to top
      currentSessionId = newSession.id;
      localStorage.setItem(CURRENT_SESSION_ID_KEY, currentSessionId);
      saveSessions();
      
      // Clear current chat & show welcome
      chatHistory = [];
      chatBox.innerHTML = '';
      
      const welcomeMsg = {
        id: generateMessageId(),
        sender: 'bot',
        content: '✅ New chat started. Choose a model and begin!',
        timestamp: getCurrentTimestamp()
      };
      chatHistory.push(welcomeMsg);
      renderMessage(welcomeMsg);
      
      renderSessionList();
    }

    // Load a specific session
    function loadSession(sessionId) {
      const session = sessions.find(s => s.id === sessionId);
      if (!session) return;
      
      currentSessionId = sessionId;
      localStorage.setItem(CURRENT_SESSION_ID_KEY, currentSessionId);
      chatHistory = session.messages || [];
      
      // Update current model (important!)
      if (session.model) {
        setActiveModel(session.model);
      }
      
      // Re-render
      chatBox.innerHTML = '';
      chatHistory.forEach(renderMessage);
      chatBox.scrollTop = chatBox.scrollHeight;
    }

    // Generate session title (first user message or fallback)
    function generateSessionTitle(messages) {
      const firstUserMsg = messages.find(m => m.sender === 'user');
      if (firstUserMsg && firstUserMsg.content) {
        return firstUserMsg.content.length > 30 
          ? firstUserMsg.content.substring(0, 30) + '…' 
          : firstUserMsg.content;
      }
      return new Date().toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    // Save current session (call after every message)
    function saveCurrentSession() {
      if (!currentSessionId) return;
      
      const session = sessions.find(s => s.id === currentSessionId);
      if (session) {
        session.messages = chatHistory;
        session.model = currentModel;
        session.title = generateSessionTitle(chatHistory);
        session.updated = getCurrentTimestamp();
        saveSessions();
        renderSessionList(); // refresh list (keeps active session on top)
      }
    }

    // Render session list
    function renderSessionList() {
      const listEl = document.getElementById('history-list');
      listEl.innerHTML = '';
      
      // Sort: most recent updated first
      const sortedSessions = [...sessions].sort((a, b) => 
        new Date(b.updated) - new Date(a.updated)
      );
      
      sortedSessions.forEach(session => {
        const el = document.createElement('div');
        el.className = `history-item ${session.id === currentSessionId ? 'active' : ''}`;
        el.dataset.sessionId = session.id;
        
        const created = new Date(session.created);
        const updated = new Date(session.updated);
        const isSameDay = created.toDateString() === updated.toDateString();
        const timeStr = isSameDay 
          ? updated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : updated.toLocaleDateString([], { month: 'short', day: 'numeric' });
        
        // Model emoji mapping
        const modelIcons = {
          copilot: '🤖',
          qwen: '⚙️',
          llama: '🦙',
          gpt: '🔮'
        };
        const modelIcon = modelIcons[session.model] || '💬';
        
        el.innerHTML = `
          <div class="history-title">${escapeHtml(session.title)}</div>
          <div class="history-meta">
            <span>${modelIcon} ${session.model}</span>
            <span>${timeStr}</span>
          </div>
        `;
        
        el.addEventListener('click', () => {
          loadSession(session.id);
          document.getElementById('history-panel').classList.remove('active');
        });
        
        listEl.appendChild(el);
      });
    }

    // Initialize active model
    function setActiveModel(model) {
      currentModel = model;
      modelOptions.forEach(option => {
        if (option.dataset.model === model) {
          option.classList.add('active');
        } else {
          option.classList.remove('active');
        }
      });
      // Save model to localStorage
      localStorage.setItem('drexter_selected_model', model);
    }
    
    // Format time as "12:29 am"
    function formatTime(date) {
      return date.toLocaleTimeString([], { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      }).toLowerCase();
    }
    
    // Get current timestamp
    function getCurrentTimestamp() {
      return new Date().toISOString();
    }
    
    // Save chat history to localStorage (OVERRIDDEN - now saves session)
    function saveChatHistory() {
      saveCurrentSession(); // ✅ Now saves to session, not flat history
    }
    
    // Load chat history from localStorage
    function loadChatHistory() {
      // REMOVED: Now handled by loadSessions()
    }
    
    // Generate unique message ID
    function generateMessageId() {
      return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    // Render a message in the chat box
    function renderMessage(msg) {
      const el = document.createElement('div');
      el.className = `message ${msg.sender}`;
      el.dataset.msgId = msg.id;
      
      const senderName = msg.sender === 'user' ? 'You' : 'Drexter AI';
      const formattedTime = formatTime(new Date(msg.timestamp));
      
      if (msg.sender === 'bot') {
        // Handle code blocks for bot messages
        if (/```/.test(msg.content)) {
          const parts = msg.content.split(/(```[\s\S]*?```)/g);
          let contentHtml = '';
          
          parts.forEach(part => {
            if (part.startsWith('```') && part.endsWith('```')) {
              const code = part.replace(/^```(\w+)?\n?/, '').replace(/```$/, '');
              contentHtml += `
                <div style="margin-top:6px">
                  <button class="copy-btn" onclick="copyCode(this, '${msg.id}')">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M16 12H18C19.1046 12 20 12.8954 20 14V20C20 21.1046 19.1046 22 18 22H8C6.89543 22 6 21.1046 6 20V14C6 12.8954 6.89543 12 8 12H10" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                      <path d="M16 4H18C19.1046 4 20 4.89543 20 6V10C20 11.1046 19.1046 12 18 12H16V4Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg> Copy
                  </button>
                  <pre class="code-block">${escapeHtml(code)}</pre>
                </div>
              `;
            } else {
              contentHtml += `<div>${escapeHtml(part)}</div>`;
            }
          });
          
          el.innerHTML = `
            <div class="message-header">
              <span>${senderName}</span>
            </div>
            ${contentHtml}
            <div class="timestamp">${formattedTime}</div>
          `;
        } else {
          el.innerHTML = `
            <div class="message-header">
              <span>${senderName}</span>
            </div>
            ${msg.content}
            <div class="timestamp">${formattedTime}</div>
          `;
        }
      } else {
        // User message
        el.innerHTML = `
          <div class="message-header">
            <span>${senderName}</span>
          </div>
          ${escapeHtml(msg.content)}
          <div class="timestamp">${formattedTime}</div>
        `;
      }
      
      chatBox.appendChild(el);
    }
    
    // Escape HTML to prevent XSS
    function escapeHtml(s) {
      if (!s) return '';
      return s.replace(/&/g, '&amp;')
              .replace(/</g, '<')
              .replace(/>/g, '>')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&#039;');
    }
    
    // Copy code to clipboard
    function copyCode(btn, msgId) {
      // Find the message element
      const msgEl = document.querySelector(`[data-msg-id="${msgId}"]`);
      if (!msgEl) return;
      
      // Find the code block
      const codeBlock = msgEl.querySelector('.code-block');
      if (!codeBlock) return;
      
      const code = codeBlock.textContent;
      navigator.clipboard.writeText(code).then(() => {
        btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 10L11 12L15 8M20 6V18C20 19.1046 19.1046 20 18 20H6C4.89543 20 4 19.1046 4 18V6C4 4.89543 4.89543 4 6 4H18C19.1046 4 20 4.89543 20 6Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Copied!';
        setTimeout(() => {
          btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 12H18C19.1046 12 20 12.8954 20 14V20C20 21.1046 19.1046 22 18 22H8C6.89543 22 6 21.1046 6 20V14C6 12.8954 6.89543 12 8 12H10" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 4H18C19.1046 4 20 4.89543 20 6V10C20 11.1046 19.1046 12 18 12H16V4Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Copy';
        }, 1500);
      });
    }
    
    // Add message to history and render (ENHANCED - now saves session)
    function addMessage(sender, content) {
      const newMsg = {
        id: generateMessageId(),
        sender,
        content,
        timestamp: getCurrentTimestamp()
      };
      
      chatHistory.push(newMsg);
      renderMessage(newMsg);
      saveChatHistory(); // triggers session save
      return newMsg;
    }
    
    // Toggle menu visibility
    hamburgerMenu.addEventListener('click', (e) => {
      e.stopPropagation();
      modelMenu.classList.toggle('active');
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!hamburgerMenu.contains(e.target) && !modelMenu.contains(e.target)) {
        modelMenu.classList.remove('active');
      }
    });

    // Handle model selection
    modelOptions.forEach(option => {
      option.addEventListener('click', () => {
        const selectedModel = option.dataset.model;
        setActiveModel(selectedModel);
        modelMenu.classList.remove('active');
        saveChatHistory(); // Save model change
      });
    });

    // ✅ UPDATED sendMessage function to use /api/chat
    async function sendMessage(){
      const text = userInput.value.trim();
      if(!text) return;
      
      // Add user message
      addMessage('user', text);
      userInput.value = '';
      
      // Add thinking indicator
      const thinkingEl = document.createElement('div');
      thinkingEl.className = 'message bot';
      thinkingEl.dataset.temp = '1';
      thinkingEl.innerHTML = `
        <div class="message-header">
          <span>Drexter AI</span>
        </div>
        <div class="typing">
          <span class="typing-indicator"></span>
          <span class="typing-indicator"></span>
          <span class="typing-indicator"></span>
        </div>
        <div class="timestamp">${formatTime(new Date())}</div>
      `;
      chatBox.appendChild(thinkingEl);
      chatBox.scrollTop = chatBox.scrollHeight;

      try {
        // Identity override
        if (/who (created|made) you/i.test(text)) {
          const identity = "I was created by Trashcore Devs, a well-known developer in JavaScript and Python fields.";
          thinkingEl.remove();
          addMessage('bot', identity);
          return;
        }

        // Get currently selected model
        const activeOption = document.querySelector('.model-option.active');
        const model = activeOption ? activeOption.dataset.model : 'copilot';
        
        // ✅ Send to your Vercel API route instead of direct nekolabs calls
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ text, model })
        });
        
        const data = await response.json();
        
        thinkingEl.remove();
        
        if (response.ok) {
          addMessage('bot', data.reply);
        } else {
          addMessage('bot', `❌ Error: ${data.error || 'Failed to get response'}`);
        }

      } catch (err) {
        thinkingEl.remove();
        const errorMsg = `❌ Error: ${err.message || 'Request failed'}`;
        addMessage('bot', errorMsg);
        console.error('Chat error', err);
      }
    }

    // Enter to send
    userInput.addEventListener('keydown', (e) => {
      if(e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendBtn.click();
      }
    });
    
    sendBtn.addEventListener('click', sendMessage);

    // ===== HISTORY PANEL EVENTS =====
    const historyToggle = document.getElementById('history-toggle');
    const historyPanel = document.getElementById('history-panel');
    const newChatBtn = document.getElementById('new-chat-btn');

    historyToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      historyPanel.classList.toggle('active');
    });

    newChatBtn.addEventListener('click', () => {
      createNewSession();
      historyPanel.classList.remove('active');
    });

    // Close panel on outside click
    document.addEventListener('click', (e) => {
      if (!historyToggle.contains(e.target) && 
          !historyPanel.contains(e.target) && 
          historyPanel.classList.contains('active')) {
        historyPanel.classList.remove('active');
      }
    });

    // Initialize on load
    window.addEventListener('DOMContentLoaded', () => {
      loadSessions(); // ✅ Loads sessions + current chat
      userInput.focus();
    });
  