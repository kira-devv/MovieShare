
import  Profile from "./CardComponents/Profile"
import ReviewBody from "./CardComponents/ReviewBody"
import { useNavigate } from "react-router";



type   review_card = 
{
    comment : string,
    date : string,
    user_name : string,
    rate : number
    
}

export default function Card({ comment, date, user_name, rate}: review_card)
{
    const navigate = useNavigate();


    function     goToProfile()
    {
        navigate(`/profile/${user_name}`);
    }

    
    return (
        <div className="w-full rounded-xl border border-white/[0.06] bg-[#161616] p-5 text-white transition-colors hover:border-white/10 sm:p-6">
            <div className="flex flex-col gap-5">
                <Profile
                    goToProfile={goToProfile}
                    userName={user_name}
                    date={date}
                    rate={rate}
                />

                <ReviewBody comment={comment} />
            </div>
        </div>
    );
}
