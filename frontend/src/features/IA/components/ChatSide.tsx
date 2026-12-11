interface   texts
{
    text : string;
}



export default function ChatSide({text} : texts)
{
    return (
    <div className="w-full flex justify-start px-2">
            <p className="max-w-[85%] md:max-w-[60%]
                bg-white/10 px-4 py-2 mt-7
                text-base md:text-lg font-medium text-lime-50
                rounded-2xl rounded-bl-sm
                wrap-break-words whitespace-pre-wrap
                border border-lime-300/10
                shadow-[0_0_12px_rgba(163,230,53,0.12)]">
                {text}
            </p>
    </div>
    )
}