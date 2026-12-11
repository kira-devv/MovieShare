import  Stars from "./stars"
import { useEffect, useState } from "react"


interface   profile
{
    userName : string,
    date  : string,
    rate : number
    goToProfile : () => void;
}


interface   Profile
{
    profilePictureUrl : string;
}



function   return_valid_date(val : string)
{
    const   date = new Date(val);
    return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        })
}


export default function Profile({userName, date, rate, goToProfile} : profile)
{
    const   [picture, SetPicture] = useState("");
    async function fetching_profile(path : string)
    {
        try
        {
            const resault = await fetch(path);

            if (!resault.ok)
                return;

            const profile_data = await resault.json() as Profile;

            SetPicture(profile_data.profilePictureUrl);
        }
        catch(err)
        {
            console.error("error while fetching profile : ", err);
        }

    }

    useEffect(() => {
        SetPicture("");

        if (!userName)
            return;

        async function fetching_profile() {
            try
            {
                const response = await fetch(`/api/profile/${userName}`);

                if (!response.ok)
                    return;

                const data = await response.json();

                if (typeof data.profilePictureUrl === "string")
                    SetPicture(data.profilePictureUrl);
            }
            catch {}
        }

        fetching_profile();
    }, [userName]);


    return (
        <div className="flex justify-between w-full cursor-default">
            <div className="flex gap-8">
                <div className="bg-red-500/30 rounded-full h-10 w-10 overflow-hidde relative cursor-pointer"  onClick={goToProfile}>
                    <img  draggable={false} src={picture ? `/api/profile/resources/${picture}` : "/profile-pic.webp"} alt={"profile image of " + userName}  className="w-full h-full drag-none select-none rounded-full object-cover"/>
                </div>
                <div className="">
                    <h2 className="font-extrabold text-lg">{userName}</h2>
                    <h4 className="text-gray-500 text-sm font-light">{return_valid_date(date)}</h4>
                </div>
            </div>
            <Stars rate={rate}/>
        </div>
    );
}