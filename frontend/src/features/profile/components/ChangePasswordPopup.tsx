import { useRef, useState } from "react";
import { RxCross2 } from "react-icons/rx";

export default function ChangePasswordPopup({closePopupHandler, setNotification} : {closePopupHandler : Function, setNotification: Function}) {

    const [newPassword, setNewPassword] = useState<string>("");
    const [currentPassword, setCurrentPassword] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);

    async function changePasswordHandler() {

        if (loading) return;
        setLoading(true);

        const lengthNewPassword = new TextEncoder().encode(newPassword).length;
        const lengthCurrentPassword = new TextEncoder().encode(currentPassword).length;
        if (lengthNewPassword > 64 || lengthNewPassword < 8) {
            setNotification({on: true, type: "error", message: "New password must be between 8 and 64 characters long."});
            setLoading(false);
            return;
        }

        if (lengthCurrentPassword > 64 || lengthCurrentPassword < 8) {
            setNotification({on: true, type: "error", message: "Current password must be between 8 and 64 characters long."});
            setLoading(false);
            return;
        }

        try {
            const response = await fetch("/api/auth/updatePassword", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({currentPassword: currentPassword, newPassword: newPassword})
            })

            if (response.ok) {
                setNotification({on: true, type: "success", message: "Password changed successfully!"});
                setCurrentPassword("");
                setNewPassword("");
                setLoading(false);
                closePopupHandler(false);
            } else {
                const err = await response.json();
                setNotification({on: true, type: "error", message: err.error || "Failed to change password. Please try again."});
                setLoading(false);
                setCurrentPassword("");
                setNewPassword("");
            }
        } catch(err) {
            setNotification({on: true, type: "error", message: "An error occurred while changing the password."});
            setLoading(false);
        }
    }

    return (
        <>
            {/* black overlay full screen*/}
            <div
                className={`
                    absolute inset-0 bg-black/80 z-60
                    flex justify-center items-center
                    w-full h-full
                `}
            >

                {/* change password container */}
                <div
                    className={`
                        md:w-[25%] w-full h-fit
                        bg-[#141414]
                        border border-[#504f56b4]
                        rounded-md
                        px-6 py-4
                        flex flex-col
                    `}
                >
                    {/* label, Heading and description text*/}
                    <div
                        className={`
                            flex justify-between
                            text-white
                            mb-4
                        `}
                    >
                        <div
                            className={`
                                flex flex-col justify-end
                            `}
                        >
                            <h1 className="font-bold text-xl">Change Your Password</h1>
                            <p className="text-sm text-[#7f7d88]">After clicking update, your password will be changed permanently.</p>
                        </div>
                        {/* close button, remove the edit tab */}
                        <RxCross2 size={20} className="cursor-pointer" onClick={() => closePopupHandler(false)}/>
                    </div>

                    {/* line split */}
                    <div className="h-px bg-[#504f56b4] mb-6"></div>

                    {/* current password input, takes the current password */}
                    <div
                        className={`
                            h-10
                            rounded-md
                            bg-[#232323]
                            px-2 py-4
                            border border-[#504f56b4]
                            flex items-center gap-3
                            mb-3
                        `}
                    >  
                        <input
                            value={currentPassword}
                            type="password" placeholder={`Current Password`} 
                            className="flex-1 outline-none"
                            onChange={(e) => setCurrentPassword(e.target.value)}
                        />
                    </div>
                    {/* new password input, takes the new password */}
                    <div
                        className={`
                            h-10
                            rounded-md
                            bg-[#232323]
                            px-2 py-4
                            border border-[#504f56b4]
                            flex items-center gap-3
                            mb-3
                        `}
                    >  
                        <input
                            value={newPassword}
                            type="password" placeholder={`New Password`} 
                            className="flex-1 outline-none"
                            onChange={(e) => setNewPassword(e.target.value)}
                        />
                    </div>
                    {/* update button, updates the password */}
                    <button
                        disabled={loading}
                        className={`
                            text-white text-sm
                            bg-[#316f16]
                            px-2 py-3
                            rounded-md
                            cursor-pointer
                        `}
                        onClick={() => changePasswordHandler()}
                    >
                        Update
                    </button>
                </div>
            </div>
        </>
    )
}