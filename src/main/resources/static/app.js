const { useState, useEffect, useRef } = React;

// Simple custom icons as inline SVG components for self-containment
const Icons = {
    User: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
    ),
    Lock: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
    ),
    Email: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
    ),
    Send: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
    ),
    Copy: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
    ),
    LogOut: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
    ),
    Play: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
    ),
    Eye: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
    ),
    EyeOff: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
    )
};

function App() {
    // Authentication States
    const [token, setToken] = useState(localStorage.getItem('token') || '');
    const [userEmail, setUserEmail] = useState('');
    const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
    const [usernameInput, setUsernameInput] = useState('');
    const [emailInput, setEmailInput] = useState('');
    const [passwordInput, setPasswordInput] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [notification, setNotification] = useState(null);

    // Navigation & Connection
    const [roomCode, setRoomCode] = useState('');
    const [currentRoom, setCurrentRoom] = useState(null); // Full room state when owner or when updated
    const [players, setPlayers] = useState([]);
    const [isInRoom, setIsInRoom] = useState(false);
    const [chatMessages, setChatMessages] = useState([]);
    const [lobbyMessage, setLobbyMessage] = useState('');
    const [copyFeedback, setCopyFeedback] = useState(false);
    
    // Game Play States
    const [gameStarted, setGameStarted] = useState(false);
    const [currentRound, setCurrentRound] = useState(1);
    const [currentPrompt, setCurrentPrompt] = useState('hi');
    const [currentMemeType, setCurrentMemeType] = useState('SINGLE_LINE'); // SINGLE_LINE | TOP_BOTTOM | MULTI_LINE
    const [memeInputs, setMemeInputs] = useState(['']); // array of texts
    const [submitted, setSubmitted] = useState(false);

    // Refs
    const stompClientRef = useRef(null);
    const chatEndRef = useRef(null);
    const pollIntervalRef = useRef(null);

    // Trigger notification auto-clear
    const showNotification = (message, type = 'error') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 5000);
    };

    // Switch auth tab and cleanly reset all form state
    const switchTab = (tab) => {
        setAuthTab(tab);
        setEmailInput('');
        setPasswordInput('');
        setUsernameInput('');
        setFieldErrors({});
        setShowPassword(false);
    };

    // Inline client-side validation — returns true if form is valid
    const validateAuthForm = (isRegister) => {
        const errors = {};
        if (isRegister && !usernameInput.trim()) {
            errors.username = 'Username is required.';
        }
        if (!emailInput.trim()) {
            errors.email = 'Email is required.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput)) {
            errors.email = 'Please enter a valid email address.';
        }
        if (!passwordInput) {
            errors.password = 'Password is required.';
        } else if (isRegister && passwordInput.length < 5) {
            errors.password = 'Password must be at least 5 characters.';
        }
        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Verify token & retrieve user profile on load or token change
    useEffect(() => {
        if (token) {
            fetchProfile(token);
        } else {
            setUserEmail('');
        }
    }, [token]);

    // WebSocket general Connection
    useEffect(() => {
        connectWebSocket();
        return () => {
            if (stompClientRef.current) {
                stompClientRef.current.disconnect();
            }
        };
    }, []);

    // Scroll to bottom of chat
    useEffect(() => {
        if (chatEndRef.current) {
            chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [chatMessages]);

    // Polling players list when in room
    useEffect(() => {
        if (isInRoom && roomCode) {
            fetchPlayers();
            pollIntervalRef.current = setInterval(fetchPlayers, 4000);
        } else {
            if (pollIntervalRef.current) {
                clearInterval(pollIntervalRef.current);
            }
        }
        return () => {
            if (pollIntervalRef.current) {
                clearInterval(pollIntervalRef.current);
            }
        };
    }, [isInRoom, roomCode]);

    const connectWebSocket = () => {
        try {
            const socket = new SockJS('/ws');
            const stompClient = Stomp.over(socket);
            
            // Suppress console debug logging from STOMP
            stompClient.debug = () => {};

            stompClient.connect({}, () => {
                stompClientRef.current = stompClient;
                addSystemChatMessage("Server Connected");

                // Subscribe to lobby chat
                stompClient.subscribe('/topic/chat', (message) => {
                    try {
                        const msg = JSON.parse(message.body);
                        addUserChatMessage(msg.sender, msg.message);
                    } catch (e) {
                        addSystemChatMessage(message.body);
                    }
                });
            }, (error) => {
                console.error("STOMP connection error:", error);
                addSystemChatMessage("WebSocket connection failed. Reconnecting in 5s...");
                setTimeout(connectWebSocket, 5000);
            });
        } catch (e) {
            console.error("WebSocket setup failed:", e);
        }
    };

    const subscribeToRoomWebSocket = (code) => {
        if (!stompClientRef.current) return;

        stompClientRef.current.subscribe('/topic/room/' + code, (message) => {
            const bodyText = message.body;
            addSystemChatMessage(`[Room ${code}] ${bodyText}`);

            if (bodyText === "Game Started") {
                setGameStarted(true);
                setSubmitted(false);
                // Prompt defaults to "hi" but owners might customize. We trigger check.
                setMemeInputs(['']);
            } else if (bodyText.includes("joined room")) {
                fetchPlayers();
            }
        });
    };

    const fetchProfile = async (authToken) => {
        try {
            const response = await fetch('/users/profile', {
                headers: { 'Authorization': 'Bearer ' + authToken }
            });
            if (response.ok) {
                const text = await response.text();
                const email = text.replace("Logged in user: ", "");
                setUserEmail(email);
            } else {
                handleLogout();
            }
        } catch (e) {
            console.error("Profile check failed", e);
            handleLogout();
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        if (!validateAuthForm(true)) return;
        setIsLoading(true);
        try {
            const response = await fetch('/users/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: usernameInput,
                    email: emailInput,
                    password: passwordInput
                })
            });

            if (response.ok) {
                showNotification("Registration successful! Please login.", "success");
                const registeredEmail = emailInput;
                setPasswordInput('');
                setUsernameInput('');
                setFieldErrors({});
                setShowPassword(false);
                setAuthTab('login');
                // Pre-fill email so user can sign in immediately
                setEmailInput(registeredEmail);
            } else {
                const errData = await response.json().catch(() => ({ message: "Registration failed." }));
                showNotification(errData.message || "Registration failed. Check inputs.");
            }
        } catch (err) {
            showNotification("Network error during registration.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!validateAuthForm(false)) return;
        setIsLoading(true);
        try {
            const response = await fetch('/users/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: emailInput,
                    password: passwordInput
                })
            });

            if (response.ok) {
                const authToken = await response.text();
                localStorage.setItem('token', authToken);
                setToken(authToken);
                showNotification("Welcome to MemeArena!", "success");
                setEmailInput('');
                setPasswordInput('');
                setUsernameInput('');
                setFieldErrors({});
            } else {
                setFieldErrors({ password: 'Invalid email or password. Please try again.' });
            }
        } catch (err) {
            showNotification("Network error during login.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        setToken('');
        setUserEmail('');
        setIsInRoom(false);
        setRoomCode('');
        setCurrentRoom(null);
        setGameStarted(false);
    };

    const handleCreateRoom = async () => {
        try {
            const response = await fetch('/rooms/create', {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + token }
            });

            if (response.ok) {
                const room = await response.json();
                setRoomCode(room.roomcode);
                setCurrentRoom(room);
                setIsInRoom(true);
                setGameStarted(false);
                setSubmitted(false);
                
                // Adjust Meme Inputs based on MemeType
                initInputs(room.currentMemeType || 'SINGLE_LINE');
                subscribeToRoomWebSocket(room.roomcode);
                showNotification("Room created successfully: " + room.roomcode, "success");
            } else {
                showNotification("Failed to create room.");
            }
        } catch (e) {
            showNotification("Network error creating room.");
        }
    };

    const handleJoinRoom = async (codeToJoin) => {
        const cleanCode = (codeToJoin || roomCode).trim().toUpperCase();
        if (!cleanCode) {
            showNotification("Please enter a room code.");
            return;
        }

        try {
            const response = await fetch('/rooms/join/' + cleanCode, {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + token }
            });

            if (response.ok) {
                const text = await response.text();
                setRoomCode(cleanCode);
                setIsInRoom(true);
                setGameStarted(false);
                setSubmitted(false);
                
                subscribeToRoomWebSocket(cleanCode);
                fetchPlayers(cleanCode);
                showNotification("Joined Room: " + cleanCode, "success");
            } else {
                showNotification("Could not join room. Check code.");
            }
        } catch (e) {
            showNotification("Network error joining room.");
        }
    };

    const fetchPlayers = async (activeCode) => {
        const code = activeCode || roomCode;
        if (!code) return;
        try {
            const response = await fetch(`/rooms/${code}/players`);
            if (response.ok) {
                const data = await response.json();
                setPlayers(data);
            }
        } catch (e) {
            console.error("Error fetching players:", e);
        }
    };

    const initInputs = (type) => {
        setCurrentMemeType(type);
        if (type === 'SINGLE_LINE') {
            setMemeInputs(['']);
        } else if (type === 'TOP_BOTTOM') {
            setMemeInputs(['', '']);
        } else if (type === 'MULTI_LINE') {
            setMemeInputs(['', '', '']);
        }
    };

    const handleStartGame = async () => {
        try {
            const response = await fetch(`/rooms/${roomCode}/start`, {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + token }
            });

            const result = await response.text();
            if (response.ok && result.includes("successfully")) {
                setGameStarted(true);
                setSubmitted(false);
                showNotification("Game started successfully!", "success");
            } else {
                showNotification(result || "Failed to start game.");
            }
        } catch (e) {
            showNotification("Network error starting game.");
        }
    };

    const handleMemeInputUpdate = (index, value) => {
        const nextInputs = [...memeInputs];
        nextInputs[index] = value;
        setMemeInputs(nextInputs);
    };

    const handleSubmitMeme = async () => {
        if (memeInputs.some(val => !val.trim())) {
            showNotification("Please fill in all meme input text fields!");
            return;
        }
        try {
            const response = await fetch(`/rooms/${roomCode}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                },
                body: JSON.stringify(memeInputs)
            });

            if (response.ok) {
                setSubmitted(true);
                showNotification("Meme submitted successfully!", "success");
            } else {
                showNotification("Meme submission failed.");
            }
        } catch (e) {
            showNotification("Network error submitting meme.");
        }
    };

    const sendLobbyChat = (e) => {
        e.preventDefault();
        if (!lobbyMessage.trim() || !stompClientRef.current) return;

        stompClientRef.current.send("/app/chat", {}, JSON.stringify({
            sender: userEmail || "Anonymous",
            message: lobbyMessage
        }));

        setLobbyMessage('');
    };

    const addSystemChatMessage = (message) => {
        setChatMessages(prev => [...prev, { message, type: 'system', id: Date.now() + Math.random() }]);
    };

    const addUserChatMessage = (sender, message) => {
        const isMe = sender === userEmail;
        setChatMessages(prev => [...prev, {
            sender,
            message,
            type: isMe ? 'me' : 'user',
            id: Date.now() + Math.random()
        }]);
    };

    const handleCopyRoomCode = () => {
        navigator.clipboard.writeText(roomCode);
        setCopyFeedback(true);
        setTimeout(() => setCopyFeedback(false), 2000);
    };

    const handleLeaveRoom = () => {
        setIsInRoom(false);
        setRoomCode('');
        setCurrentRoom(null);
        setPlayers([]);
        setGameStarted(false);
        setSubmitted(false);
        showNotification("Left the room.", "success");
    };

    return (
        <div id="app">
            {/* Header / Navbar */}
            <header className="navbar">
                <div className="logo" onClick={() => !isInRoom && setRoomCode('')}>
                    MEMEARENA <span>BETA</span>
                </div>
                {token && (
                    <div className="user-badge">
                        <div className="user-avatar">
                            {(userEmail || 'U')[0].toUpperCase()}
                        </div>
                        <span>{userEmail || 'Loading...'}</span>
                        <button className="logout-btn" onClick={handleLogout}>
                            <Icons.LogOut /> Logout
                        </button>
                    </div>
                )}
            </header>

            {/* Main Section */}
            <main className="container">
                {/* Notification Area */}
                {notification && (
                    <div style={{ position: 'fixed', top: '80px', right: '20px', zIndex: 1000 }} className={`alert alert-${notification.type}`}>
                        {notification.message}
                    </div>
                )}

                {!token ? (
                    /* Auth screen */
                    <div className="glass-card auth-card">
                        <div className="auth-tabs">
                            <div 
                                className={`auth-tab ${authTab === 'login' ? 'active' : ''}`}
                                onClick={() => switchTab('login')}
                            >
                                LOGIN
                            </div>
                            <div 
                                className={`auth-tab ${authTab === 'register' ? 'active' : ''}`}
                                onClick={() => switchTab('register')}
                            >
                                REGISTER
                            </div>
                        </div>

                        {authTab === 'login' ? (
                            <form onSubmit={handleLogin}>
                                <h2 className="card-title text-center">Welcome Back</h2>
                                <p className="card-subtitle text-center">Sign in to start creating memes</p>
                                
                                <div className="form-group">
                                    <label>Email Address</label>
                                    <div className="input-wrapper">
                                        <Icons.Email className="input-icon" />
                                        <input 
                                            id="login-email"
                                            type="email" 
                                            className={`form-input ${fieldErrors.email ? 'invalid' : ''}`}
                                            placeholder="Enter your email" 
                                            value={emailInput}
                                            onChange={(e) => { setEmailInput(e.target.value); setFieldErrors(p => ({...p, email: ''})); }}
                                            autoFocus
                                            required
                                        />
                                    </div>
                                    {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
                                </div>

                                <div className="form-group">
                                    <label>Password</label>
                                    <div className="input-wrapper">
                                        <Icons.Lock className="input-icon" />
                                        <input 
                                            id="login-password"
                                            type={showPassword ? 'text' : 'password'}
                                            className={`form-input ${fieldErrors.password ? 'invalid' : ''}`}
                                            placeholder="••••••••" 
                                            value={passwordInput}
                                            onChange={(e) => { setPasswordInput(e.target.value); setFieldErrors(p => ({...p, password: ''})); }}
                                            style={{ paddingRight: '3rem' }}
                                            required
                                        />
                                        <button type="button" className="password-toggle" onClick={() => setShowPassword(v => !v)} tabIndex={-1} aria-label="Toggle password visibility">
                                            {showPassword ? <Icons.EyeOff /> : <Icons.Eye />}
                                        </button>
                                    </div>
                                    {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
                                </div>

                                <button id="login-btn" type="submit" className={`btn btn-primary mt-4 ${isLoading ? 'loading' : ''}`} style={{ width: '100%' }} disabled={isLoading}>
                                    {isLoading ? '' : 'Sign In'}
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={handleRegister}>
                                <h2 className="card-title text-center">Create Account</h2>
                                <p className="card-subtitle text-center">Join the ultimate meme multiplayer battle</p>
                                
                                <div className="form-group">
                                    <label>Username</label>
                                    <div className="input-wrapper">
                                        <Icons.User className="input-icon" />
                                        <input 
                                            id="register-username"
                                            type="text" 
                                            className={`form-input ${fieldErrors.username ? 'invalid' : ''}`}
                                            placeholder="MemeLord_99" 
                                            value={usernameInput}
                                            onChange={(e) => { setUsernameInput(e.target.value); setFieldErrors(p => ({...p, username: ''})); }}
                                            autoFocus
                                            required
                                        />
                                    </div>
                                    {fieldErrors.username && <span className="field-error">{fieldErrors.username}</span>}
                                </div>

                                <div className="form-group">
                                    <label>Email Address</label>
                                    <div className="input-wrapper">
                                        <Icons.Email className="input-icon" />
                                        <input 
                                            id="register-email"
                                            type="email" 
                                            className={`form-input ${fieldErrors.email ? 'invalid' : ''}`}
                                            placeholder="email@example.com" 
                                            value={emailInput}
                                            onChange={(e) => { setEmailInput(e.target.value); setFieldErrors(p => ({...p, email: ''})); }}
                                            required
                                        />
                                    </div>
                                    {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
                                </div>

                                <div className="form-group">
                                    <label>Password (Min 5 Characters)</label>
                                    <div className="input-wrapper">
                                        <Icons.Lock className="input-icon" />
                                        <input 
                                            id="register-password"
                                            type={showPassword ? 'text' : 'password'}
                                            className={`form-input ${fieldErrors.password ? 'invalid' : ''}`}
                                            placeholder="••••••••" 
                                            value={passwordInput}
                                            onChange={(e) => { setPasswordInput(e.target.value); setFieldErrors(p => ({...p, password: ''})); }}
                                            style={{ paddingRight: '3rem' }}
                                            required
                                            minLength={5}
                                        />
                                        <button type="button" className="password-toggle" onClick={() => setShowPassword(v => !v)} tabIndex={-1} aria-label="Toggle password visibility">
                                            {showPassword ? <Icons.EyeOff /> : <Icons.Eye />}
                                        </button>
                                    </div>
                                    {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
                                </div>

                                <button id="register-btn" type="submit" className={`btn btn-primary mt-4 ${isLoading ? 'loading' : ''}`} style={{ width: '100%' }} disabled={isLoading}>
                                    {isLoading ? '' : 'Sign Up'}
                                </button>
                            </form>
                        )}
                    </div>
                ) : !isInRoom ? (

                    /* Lobby Screen */
                    <div className="glass-card lobby-card">
                        <div className="flex-between mb-4">
                            <div>
                                <h2 className="card-title">Meme Arena Lobby</h2>
                                <p className="card-subtitle" style={{ marginBottom: 0 }}>Join an existing match or create your own</p>
                            </div>
                        </div>

                        <div className="lobby-grid">
                            {/* Actions Column */}
                            <div>
                                <div className="section-box">
                                    <h3>Create a Room</h3>
                                    <p className="card-subtitle" style={{ marginBottom: '1rem' }}>Create a custom arena. You will be the owner and can start the game.</p>
                                    <button className="btn btn-primary" onClick={handleCreateRoom}>
                                        <Icons.Play /> Create Room
                                    </button>
                                </div>

                                <div className="section-box">
                                    <h3>Join a Room</h3>
                                    <p className="card-subtitle" style={{ marginBottom: '1rem' }}>Enter the 6-character code of the arena you want to join.</p>
                                    <div className="action-row">
                                        <input 
                                            type="text" 
                                            className="form-input" 
                                            style={{ paddingLeft: '1rem', textTransform: 'uppercase' }}
                                            placeholder="e.g. AB49XY" 
                                            value={roomCode}
                                            onChange={(e) => setRoomCode(e.target.value)}
                                        />
                                        <button className="btn btn-secondary" onClick={() => handleJoinRoom()}>
                                            Join Room
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Lobby Chat Column */}
                            <div className="chat-container">
                                <h3 style={{ marginBottom: '0.5rem' }}>Global Lobby Chat</h3>
                                <div className="chat-messages">
                                    {chatMessages.length === 0 ? (
                                        <div className="chat-bubble system">No messages yet. Say hello!</div>
                                    ) : (
                                        chatMessages.map(msg => (
                                            <div key={msg.id} className={`chat-bubble ${msg.type}`}>
                                                {msg.sender && <span className="bubble-sender">{msg.sender}</span>}
                                                {msg.message}
                                            </div>
                                        ))
                                    )}
                                    <div ref={chatEndRef} />
                                </div>
                                <form onSubmit={sendLobbyChat} className="chat-input-area">
                                    <input 
                                        type="text" 
                                        className="form-input" 
                                        style={{ paddingLeft: '1rem' }} 
                                        placeholder="Type lobby message..." 
                                        value={lobbyMessage}
                                        onChange={(e) => setLobbyMessage(e.target.value)}
                                        required
                                    />
                                    <button type="submit" className="btn btn-primary btn-icon-only">
                                        <Icons.Send />
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* Active Room Screen */
                    <div className="glass-card lobby-card">
                        <div className="flex-between mb-4" style={{ flexWrap: 'wrap', gap: '1rem' }}>
                            <div>
                                <h2 className="card-title">Meme Arena</h2>
                                <span className="card-subtitle" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <span className="pulse-dot"></span> Live Match Room
                                </span>
                            </div>
                            <div className="flex-between gap-3">
                                <button className="btn btn-secondary" onClick={handleLeaveRoom}>
                                    Leave Room
                                </button>
                            </div>
                        </div>

                        {/* Room Info Row */}
                        <div className="room-badge">
                            <div>
                                <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Room Code:</span>
                                <div className="room-code-display">{roomCode}</div>
                            </div>
                            <button className="btn btn-secondary" onClick={handleCopyRoomCode}>
                                <Icons.Copy /> {copyFeedback ? 'Copied!' : 'Copy Code'}
                            </button>
                        </div>

                        {/* Players list */}
                        <div className="section-box mt-4">
                            <h3>Players in Room ({players.length})</h3>
                            <div className="players-grid">
                                {players.map((email, idx) => {
                                    // Check if email matches owner email (which we get from currentRoom)
                                    const isOwner = currentRoom && currentRoom.ownerEmail === email;
                                    return (
                                        <div key={idx} className={`player-tag ${isOwner ? 'owner' : ''}`}>
                                            {email}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {!gameStarted ? (
                            /* Game Not Started yet */
                            <div className="section-box mt-4 text-center" style={{ padding: '3rem 2rem' }}>
                                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Waiting for Match Start</h3>
                                {currentRoom && currentRoom.ownerEmail === userEmail ? (
                                    <div>
                                        <p className="card-subtitle" style={{ marginBottom: '1.5rem' }}>You are the room owner. Press Start Game below once players have joined.</p>
                                        <div className="flex-between gap-2" style={{ justifyContent: 'center' }}>
                                            <button className="btn btn-secondary" onClick={() => initInputs('SINGLE_LINE')} style={{ borderColor: currentMemeType === 'SINGLE_LINE' ? 'var(--accent-cyan)' : '' }}>Single Line</button>
                                            <button className="btn btn-secondary" onClick={() => initInputs('TOP_BOTTOM')} style={{ borderColor: currentMemeType === 'TOP_BOTTOM' ? 'var(--accent-cyan)' : '' }}>Top/Bottom</button>
                                            <button className="btn btn-secondary" onClick={() => initInputs('MULTI_LINE')} style={{ borderColor: currentMemeType === 'MULTI_LINE' ? 'var(--accent-cyan)' : '' }}>Multi-Line</button>
                                        </div>
                                        <button className="btn btn-primary mt-4" onClick={handleStartGame}>
                                            <Icons.Play /> Start Game
                                        </button>
                                    </div>
                                ) : (
                                    <p className="card-subtitle">Only the owner ({currentRoom ? currentRoom.ownerEmail : 'loading...'}) can start the match.</p>
                                )}
                            </div>
                        ) : (
                            /* Game In Progress */
                            <div className="game-layout mt-4">
                                {/* Meme Board and Editor */}
                                <div className="game-board">
                                    <div className="meme-card">
                                        <div className="meme-header">
                                            <div className="round-info">Round {currentRound}</div>
                                            <div className="meme-badge">{currentMemeType.replace('_', ' ')}</div>
                                        </div>
                                        
                                        {/* Canvas with real-time text binding */}
                                        <div className="meme-canvas">
                                            <div className="meme-bg-pattern"></div>
                                            
                                            {currentMemeType === 'SINGLE_LINE' && (
                                                <>
                                                    <div className="meme-text placeholder-text"></div>
                                                    <div className="meme-text">{memeInputs[0] || 'Write Meme Text Here'}</div>
                                                    <div className="meme-text placeholder-text"></div>
                                                </>
                                            )}

                                            {currentMemeType === 'TOP_BOTTOM' && (
                                                <>
                                                    <div className="meme-text">{memeInputs[0] || 'Top Text'}</div>
                                                    <div className="meme-text">{memeInputs[1] || 'Bottom Text'}</div>
                                                </>
                                            )}

                                            {currentMemeType === 'MULTI_LINE' && (
                                                <>
                                                    <div className="meme-text" style={{ fontSize: '1.8rem' }}>{memeInputs[0] || 'Line 1'}</div>
                                                    <div className="meme-text" style={{ fontSize: '1.8rem' }}>{memeInputs[1] || 'Line 2'}</div>
                                                    <div className="meme-text" style={{ fontSize: '1.8rem' }}>{memeInputs[2] || 'Line 3'}</div>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Prompts info */}
                                    <div className="meme-prompt-display">
                                        <div className="prompt-title">Current Round Prompt</div>
                                        <div className="prompt-content">"{currentPrompt}"</div>
                                    </div>

                                    {/* Editor Submissions box */}
                                    <div className="section-box submission-box">
                                        <h3>Your Submission</h3>
                                        <p className="card-subtitle" style={{ marginBottom: '1rem' }}>Enter text lines based on the layout above.</p>
                                        
                                        {!submitted ? (
                                            <div>
                                                {memeInputs.map((textVal, idx) => (
                                                    <div key={idx} className="sub-input-row">
                                                        <label>
                                                            {currentMemeType === 'TOP_BOTTOM' 
                                                                ? (idx === 0 ? 'Top Text' : 'Bottom Text') 
                                                                : `Text Line ${idx + 1}`}
                                                        </label>
                                                        <input 
                                                            type="text" 
                                                            className="form-input" 
                                                            style={{ paddingLeft: '1.25rem' }} 
                                                            placeholder="Type your hilarious meme caption..." 
                                                            value={textVal}
                                                            onChange={(e) => handleMemeInputUpdate(idx, e.target.value)}
                                                        />
                                                    </div>
                                                ))}
                                                <button className="btn btn-primary mt-2" onClick={handleSubmitMeme}>
                                                    Submit Caption
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="alert alert-success" style={{ margin: 0 }}>
                                                Caption submitted! Waiting for other participants to submit...
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Right Panel: Live Room Chat Log */}
                                <div className="chat-container">
                                    <h3 style={{ marginBottom: '0.5rem' }}>Live Room Logs & Chat</h3>
                                    <div className="chat-messages">
                                        {chatMessages.map(msg => (
                                            <div key={msg.id} className={`chat-bubble ${msg.type}`}>
                                                {msg.sender && <span className="bubble-sender">{msg.sender}</span>}
                                                {msg.message}
                                            </div>
                                        ))}
                                        <div ref={chatEndRef} />
                                    </div>
                                    <form onSubmit={sendLobbyChat} className="chat-input-area">
                                        <input 
                                            type="text" 
                                            className="form-input" 
                                            style={{ paddingLeft: '1rem' }} 
                                            placeholder="Type room message..." 
                                            value={lobbyMessage}
                                            onChange={(e) => setLobbyMessage(e.target.value)}
                                            required
                                        />
                                        <button type="submit" className="btn btn-primary btn-icon-only">
                                            <Icons.Send />
                                        </button>
                                    </form>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </main>

            <footer className="app-footer">
                &copy; {new Date().getFullYear()} MemeArena Game Lobby. Powered by React & Spring Boot.
            </footer>
        </div>
    );
}

// Render the application
const rootElement = document.getElementById('root');
const root = ReactDOM.createRoot(rootElement);
root.render(<App />);
