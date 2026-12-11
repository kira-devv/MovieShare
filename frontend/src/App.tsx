import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { useEffect, useState, useRef } from "react";
import ProfileSettings from "./features/profile/components/ProfileSettings";
import Profile, { type UserProfileType } from "./features/profile/components/Profile";
import ProfileSearch from "./features/profile/components/ProfileSearch";
import NotificationPopUp, { type NotificationType } from "./shared/components/NotificationPopUp";
import Home from "./features/Home/Home";
import ChatWindow from "./features/chat/components/Chat";
import IA from "./features/IA/IA";
import Nav from "./shared/components/Nav"; //auth
import LoginPage from "./features/auth/components/LoginPage"; //auth
import RegisterPage from "./features/auth/components/RegisterPage"; //auth
import TermsPage from "./features/Home/components/TermsPage";
import PrivacyPage from "./features/Home/components/PrivacyPolicy"
import ProfileWithKey from "./features/profile/components/ProfileWithKey";


let lastRefreshAt = 0;
type RefreshResult = "ok" | "invalid" | "network";
	async function refreshTokens(): Promise<RefreshResult> {
		const run = async (): Promise<RefreshResult> => {
			try {
				const res = await fetch("/api/auth/session/refresh", { method: "POST" });
				if (!res.ok)
					return "network";
				const data = await res.json();
				if (data.refreshed) 
					lastRefreshAt = Date.now();
				return data.refreshed ? "ok" : "invalid";
			} catch {
				return "network";
			}
		};
		try {
			if (navigator.locks) return await navigator.locks.request("auth-refresh", run);
			return await run();
		} catch {
			return "network";
		}
	}
	


function AppShell() {
	const [isAuth, setIsAuth] = useState (false); // auth
	const [ready, setReady] = useState(false); // auth
	const [userData, setUserData] = useState<UserProfileType | null>(null);
	const [globalUserDataChanged, setGlobalUserDataChanged] = useState(false);
	const [notification, setNotification] = useState<NotificationType>({ on: false, type: "success", message: "" });
	const [ws, setWs] = useState<WebSocket | null>(null);
	const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
	const usernameRef = useRef<string | undefined>(undefined);
	const [isOauth, setIsOauth] = useState(false);	
	
	useEffect(() => { usernameRef.current = userData?.username; }, [userData]);

	const refreshSession = async () => {
    try {
        let me = await (await fetch("/api/auth/me")).json();
        if (!me.authenticated) {
           	if (await refreshTokens() === "ok")
                me = await (await fetch("/api/auth/me")).json();
        }
        setIsOauth(Boolean(me.isGoogle));
        setIsAuth(Boolean(me.authenticated));
        return Boolean(me.authenticated);
    }
    catch {
        setIsAuth(false);
        return false;
    }
}
	useEffect(() => {
		if (!isAuth) return;
		const check = async () => {
			if (document.visibilityState !== "visible") return;
			if (Date.now() - lastRefreshAt < 10 * 60 * 1000) return;   // token is still young
			if (await refreshTokens() === "invalid") setIsAuth(false);   // really signed out
		};
		check();                                                       // right away (page load / login)
		const id = setInterval(check, 60 * 1000);                      // look every minute
		document.addEventListener("visibilitychange", check);          // and when the tab comes back
		return () => {
			clearInterval(id);
			document.removeEventListener("visibilitychange", check);
		};
	}, [isAuth]);
	
	const logout = () => { //we call this function in nav , and here we just update the stat of isAuth to false
  		setIsAuth(false);
		setUserData(null);
		setIsOauth(false);
		setWs(null);
		setOnlineUsers(new Set());
	};

	useEffect(() => {
		const checkAuth = async () => {
			await refreshSession();
			setReady(true); // this process take time that why we make default false and when we make use is finish we display the content
		}
		checkAuth();
	}, []);

	useEffect(() => {
		
		async function getUserData() {

			if (!isAuth) return;

			try {
				const response = await fetch("/api/profile/me");
				if (response.ok) {
					const data = await response.json();
					setUserData(data);
				} else {
					setNotification({on: true, type: "error", message: "Failed to load user data!"});
				}
			} catch {
				setNotification({on: true, type: "error", message: "Server error while loading user data!"});
			}
		}

		getUserData();

	}, [isAuth, globalUserDataChanged]);

	useEffect(() => {
		if (!notification.on) return;
		const id = setTimeout(() => setNotification({ ...notification, on: false }), 5000);
		return () => clearTimeout(id);
	}, [notification]);

	useEffect(() => {
		if (!isAuth) return;
		let disposed = false;
		let socket: WebSocket | null = null;
		let retry = 0;
		let lastRefresh = 0;
		let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
		let stableConnectionTimer: ReturnType<typeof setTimeout> | undefined;
		const proto = window.location.protocol === "https:" ? "wss" : "ws";
		const connect = () => {
			if (disposed) return;
			const currentSocket = new WebSocket(`${proto}://${window.location.host}/api/ws`);
			socket = currentSocket;
			currentSocket.onopen = () => {
				if (disposed || socket !== currentSocket) return;
				setWs(currentSocket);
				stableConnectionTimer = setTimeout(() => {
					if (!disposed && socket === currentSocket) retry = 0;
				}, 10_000);
			};
			currentSocket.onmessage = (event) => {
				if (disposed || socket !== currentSocket) return;
				const payload = JSON.parse(event.data);
				if (payload.kind === "online_list") {
					setOnlineUsers(new Set(payload.usernames));
				} else if (payload.kind === "status") {
					setOnlineUsers((prev) => {
						const next = new Set(prev);
						if (payload.online) next.add(payload.username);
						else next.delete(payload.username);
						return next;
					});
				} else if (payload.kind === "friend_added") {
					if (payload.initiator !== usernameRef.current)
						setNotification({ on: true, type: "success", message: `${payload.username} added you as a friend` });
				} else if (payload.kind === "friend_removed") {
					if (payload.initiator !== usernameRef.current)
						setNotification({ on: true, type: "error", message: `${payload.username} removed you from friends` });
				} else if (payload.kind === "message" && payload.from !== usernameRef.current) {
					setNotification({ on: true, type: "success", message: `New message from ${payload.from}` });
				} else if (payload.kind === "error") {
					setNotification({ on: true, type: "error", message: payload.message });
				}
			};
			currentSocket.onclose = async (event) => {
				if (socket !== currentSocket) return;
				if (stableConnectionTimer) clearTimeout(stableConnectionTimer);
				stableConnectionTimer = undefined;
				if (disposed) return;
				setWs(null);
				setOnlineUsers(new Set());
				if (event.code === 4001 && Date.now() - lastRefresh > 10_000) {
					lastRefresh = Date.now();
					const result = await refreshTokens();
					if (disposed || socket !== currentSocket) return;
					if (result === "invalid") {
						setIsAuth(false);
						return;
					}
					if (result === "ok") {
						connect();
						return;
					}
				}
				const delay = Math.min(1000 * 2 ** retry, 30_000);
				retry++;
				reconnectTimer = setTimeout(connect, delay);
			};
		};
		connect();
		return () => {
			disposed = true;
			if (reconnectTimer) clearTimeout(reconnectTimer);
			if (stableConnectionTimer) clearTimeout(stableConnectionTimer);
			socket?.close();
			setWs(null);
			setOnlineUsers(new Set());
		};
	}, [isAuth]);

	// !ready mean that still process of login/register not mean is login or not 
	if (!ready)
		return <div className="h-screen w-full bg-black"></div>;
	return (
		<>
			<NotificationPopUp notification={notification} />
			<div className="flex">
				
				{isAuth && <Nav userData={userData} ws={ws} logout={logout} setNotification={setNotification} />}
				<Routes>
					<Route path="/terms" element={<TermsPage />} /> 
					<Route path="/privacy" element={<PrivacyPage />} />

				{ isAuth ? (
					<>
					<Route path="/home" element={<Home />} />
					<Route path="/chat" element={<ChatWindow ws={ws} currentUser={userData?.username ?? null} onlineUsers={onlineUsers} setNotification={setNotification} />} />
					<Route path="/discover" element={<IA />} />
					<Route path="/search" element={<ProfileSearch setNotification={setNotification} />} />
					<Route path="/settings" element={ <ProfileSettings setGlobalUserDataChanged={setGlobalUserDataChanged} setNotification={setNotification} isOauth={isOauth} />}/>
					<Route path="/profile/:username" element={<ProfileWithKey userUsername={userData?.username || ""} setNotification={setNotification} ws={ws} />} />
					<Route path="*" element={<Navigate to="/home" replace />} />
					</>
				) : (
					<>
					<Route path="/login" element={<LoginPage refreshSession={refreshSession}/>} /> 
					<Route path="/register" element={<RegisterPage refreshSession={refreshSession}/>} /> 
					<Route path="*" element={<Navigate to="/login" replace />} />
					</>
				)}
					</Routes>
			</div>
		</>
	);
}

export default function App() {
	return (
			<BrowserRouter>
				<AppShell />
			</BrowserRouter>
	);
}
