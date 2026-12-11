

type  rates = 
{
    rate : number;
}



export default function Stars({ rate } : rates) {
    return (
        <div className="text-amber-400">
            {"★".repeat(rate)}
            <span className="text-gray-400">
                {"☆".repeat(5 - rate)}
            </span>
        </div>
    );
}