import { IoNotifications } from "react-icons/io5";

export interface NotificationType {
    on: boolean;
    type: "error" | "success";
    message: string;
}

export default function NotificationPopUp({notification}: {notification: NotificationType}) {

    // const [notification, setNotification] = useState<NotificationType>({on: false, type: "success", message: ""});

    return (
        <>
            <div
                className={`
                    rounded-md
                    max-w-60 md:max-w-80
                    fixed top-8 md:right-6 right-4 z-100
                    py-2 px-3
                    ${notification.on ? "translate-x-0 opacity-100" : "translate-x-[120%] opacity-0 pointer-events-none"}
                    ${notification.type === "error" ? "bg-[#a20000]" : "bg-[#027802fb]"}
                    transform
                    transition-all duration-800
                    ease-in-out
                `}
            >  
                <p
                    className={`
                        text-white text-[12px] font-semibold 
                        flex items-center gap-2
                    `}
                >
                    <IoNotifications className=""/>
                    {notification.message}
                </p>
            </div>            
        </>
    )
}