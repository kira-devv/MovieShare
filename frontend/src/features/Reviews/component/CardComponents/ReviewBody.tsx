
interface review_body 
{
    comment : string,
}
export default function ReviewBody({ comment }: review_body) {
    return (
        <div className="w-full text-sm font-medium text-white lg:text-xl 2xl:w-[80%]">
            <p className="break-words [overflow-wrap:anywhere]">
                {comment}
            </p>
        </div>
    );
}