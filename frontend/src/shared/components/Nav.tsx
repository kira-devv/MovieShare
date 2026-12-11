import { useState } from "react";
import { FaComment, FaHome, FaRobot, FaSearch, FaSignOutAlt, FaFileContract } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router";
import type { UserProfileType } from "../../features/profile/components/Profile";

export default function Nav({ userData, ws, logout, setNotification }: { userData: UserProfileType | null; ws: WebSocket | null; logout: () => void, setNotification: Function }) {
    const [isHidden, setIsHidden] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = async () => {
        try {
            await fetch("/api/auth/session/logout",{method: 'POST'});
        } catch (err) {
            setNotification({on: true, message: "Failed to logout", type: "error"});
        } finally {
            logout();
            ws?.close(1000, "logout");
            navigate("/login", { replace: true });
        }
    };

    return (
        <>
            <div 
                className={`
                    text-[#aaa8b4]
                    bg-[#080b10]
                    overflow-hidden
                    transition-all duration-300 ease-in-out
                    fixed bottom-0 left-0 right-0 z-50
                    md:border-t-0 border-t border-t-[#aaa8b485]
                    md:h-dvh
                    md:text-[14px]
                    px-3 py-2
                    md:py-6 md:px-3
                    md:static
                    flex md:flex-col
                    shrink-0
                    md:border-r md:border-r-[#aaa8b485]
                    ${isHidden ? "md:w-22" : "md:w-64"}
                `}
            >
                {/* logo section */}
                <button className="md:block hidden mb-4 pl-1 pr-2.5">
                    <div
                        className="w-14 h-14 overflow-hidden"
                        onClick={() => setIsHidden(!isHidden)}
                    >
                        <img src="/logo.webp" alt="movieshare logo" className="h-full w-full select-none"/>
                    </div>
                </button>

                {/* navigation section */}
                <div className="flex-1 flex md:flex-col justify-between">

                    {/* pages navigation */}
                    <nav
                        className={`
                            flex md:flex-col flex-row items-center justify-evenly w-full
                            py-2 md:px-0 md:py-0
                        `}
                    >
                        {/* home navigation button */}
                        <button 
                            className={`
                                flex items-center justify-center md:justify-start  md:gap-4
                                md:w-full w-fit h-fit
                                hover:bg-[#192029] 
                                ${location.pathname === '/home' ? "bg-[#192029] font-bold text-white" : ""}
                                transition duration-300 ease-in-out 
                                md:pl-5 md:pr-2.5 md:py-2 px-3 py-2
                                rounded-[10px]  
                                md:mt-3
                                md:shrink-0
                            `}
                            onClick={() => navigate("/home")}
                        >
                            <FaHome size={"21px"} color={location.pathname === "/home" ? "#f92a22" : "#aaa8b4"} className="md:shrink-0"/>
                            <p
                                className={`
                                    ${!isHidden ? "opacity-100" : "opacity-0"} 
                                    transition duration-300
                                    whitespace-nowrap
                                    md:block hidden 
                                `}
                            >
                                Home
                            </p>
                        </button>

                        {/* chat navigation button */}
                        <button 
                            className={`
                                flex items-center justify-center md:justify-start  md:gap-4
                                md:w-full w-fit h-fit
                                hover:bg-[#192029] 
                                ${location.pathname === '/chat' ? "bg-[#192029] font-bold text-white" : ""}
                                transition duration-300 ease-in-out 
                                md:pl-5 md:pr-2.5 md:py-2 px-3 py-2
                                rounded-[10px]  
                                md:mt-3
                                md:shrink-0
                            `}
                            onClick={() => navigate("/chat")}
                        >
                            <FaComment size={"21px"} color={location.pathname === "/chat" ? "#f92a22" : "#aaa8b4"} className="shrink-0"/>
                            <p
                                className={`
                                    ${!isHidden ? "opacity-100" : "opacity-0"} 
                                    transition duration-300
                                    whitespace-nowrap
                                    md:block hidden 
                                `}
                            >
                                Chat
                            </p>
                        </button>

                        {/* AI discovery button */}
                        <button 
                            className={`
                                flex items-center justify-center md:justify-start  md:gap-4
                                md:w-full w-fit h-fit
                                hover:bg-[#192029] 
                                ${location.pathname === '/discover' ? "bg-[#192029] font-bold text-white" : ""}
                                transition duration-300 ease-in-out 
                                md:pl-5 md:pr-2.5 md:py-2 px-3 py-2
                                rounded-[10px]  
                                md:mt-3
                                md:shrink-0
                            `}
                            onClick={() => navigate("/discover")}
                        >
                            <FaRobot size={"21px"} color={location.pathname === "/discover" ? "#f92a22" : "#aaa8b4"} className="shrink-0"/>
                            <p
                                className={`
                                    ${!isHidden ? "opacity-100" : "opacity-0"}
                                    transition duration-300
                                    whitespace-nowrap
                                    md:block hidden 
                                `}
                            >
                                AI Discovery
                            </p>
                        </button>

                        {/* Search Profile button */}
                        <button 
                            className={`
                                flex items-center justify-center md:justify-start  md:gap-4
                                md:w-full w-fit h-fit
                                hover:bg-[#192029] 
                                ${location.pathname === '/search' ? "bg-[#192029] font-bold text-white" : ""}
                                transition duration-300 ease-in-out 
                                md:pl-5 md:pr-2.5 md:py-2 px-3 py-2
                                rounded-[10px]  
                                md:mt-3
                                md:shrink-0
                            `}
                            onClick={() => navigate("/search")}
                        >
                            <FaSearch size={"21px"} color={location.pathname === "/search" ? "#f92a22" : "#aaa8b4"} className="shrink-0"/>
                            <p
                                className={`
                                    ${!isHidden ? "opacity-100" : "opacity-0"}
                                    transition duration-300
                                    whitespace-nowrap
                                    md:block hidden 
                                `}
                            >
                                Search Profile
                            </p>
                        </button>

                        {/* logout button */}
                        <button
                            className={`
                                flex items-center justify-center md:justify-start  md:gap-4
                                md:w-full w-fit h-fit
                                hover:bg-[#192029]
                                transition duration-300 ease-in-out
                                md:pl-5 md:pr-2.5 md:py-2 px-3 py-2
                                rounded-[10px]
                                md:mt-3
                                md:shrink-0
                            `}
                            onClick={handleLogout}
                        >
                            <FaSignOutAlt size={"21px"} color="#aaa8b4" className="shrink-0"/>
                            <p
                                className={`
                                    ${!isHidden ? "opacity-100" : "opacity-0"}
                                    transition duration-300
                                    whitespace-nowrap
                                    md:block hidden
                                `}
                            >
                                Logout
                            </p>
                        </button>
                    </nav>

                    {/* profile navigation button*/}
                    <button
                        className={`
                            flex items-center
                            gap-4 
                            text-white 
                            hover:bg-[#192029] 
                            ${location.pathname === "/settings" ? "bg-[#192029]" : ""}
                            transition duration-300 ease-in-out 
                            px-3 py-2 
                            rounded-[10px]  
                            md:mb-3 md:mt-3
                        `}
                        onClick={() => navigate("/settings")}
                    >
                        <div className="md:w-10 md:h-10 w-8 h-8 shrink-0 rounded-full overflow-hidden">
                            <img src={userData?.profilePictureUrl ? "/api/profile/resources/" + userData.profilePictureUrl  : "/profile-pic.webp"} alt="profile picture" className="w-full h-full object-cover"/>
                        </div>
                        <p
                            className={`
                                
                                transition duration-300
                                ${!isHidden ? "opacity-100" : "opacity-0"}
                                ${location.pathname === "/settings" ? "font-bold" : ""}
                                md:block hidden
                                select-none
                            `}
                        >
                            {userData?.username || "Unknown"}
                        </p>
                    </button>
                </div>
            </div>
        </>
    )
}