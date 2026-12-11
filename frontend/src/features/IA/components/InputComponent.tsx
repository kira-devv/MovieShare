import { useRef, type RefObject} from "react"



interface	Shared_Type
{
	text : RefObject<HTMLTextAreaElement | null>,
	load? : boolean,
	send : (message: string) => void
}

export function	InputUI({text, send , load} : Shared_Type)
{

	const	send_handler = () =>
	{
		const message = text.current?.value.trim() || "";
		if (!message)
			return;
		if (message.length > 7000)
    		return;
		send(message);
		if (text.current)
			text.current.value = "";//ww
	};
	return (
		<div className="mb-20 flex h-40 w-full justify-center items-center px-4 ">
      		<div className="group relative flex w-full flex-col rounded-2xl border border-rose-500/20 bg-zinc-950/80 p-3 shadow-xl shadow-rose-950/10 transition-all duration-300 focus-within:border-rose-500/50 focus-within:shadow-rose-500/10 md:w-1/2">
				<textarea
					id="id-01"
					name="id-01"
					ref={text}
					maxLength={7000}
					onKeyDown={(e) => {
						if (e.key === "Enter" && !e.shiftKey) {
							e.preventDefault();

							if (!load)
								send_handler();
						}
					}}
					placeholder="Write your message..."
					className="min-h-0 w-full flex-1 resize-none bg-transparent px-3 py-2 text-base leading-relaxed text-white outline-none placeholder:text-zinc-500"
					/>
    			<div className="flex  items-center justify-end border-t border-white/10 pt-3">
					<button
						 disabled={load}
						 onClick={() => {
								send_handler()
						}}
						type="button"
						className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-950/30 transition-all duration-200 hover:scale-[1.02] hover:from-rose-500 hover:to-red-500 active:scale-95 disabled:active:scale-100 disabled:cursor-default disabled:opacity-50"
						>
							Send
							<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							className="h-4 w-4"
							>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								d="M22 2 11 13"
								/>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								d="m22 2-7 20-4-9-9-4 20-7Z"
								/>
							</svg>
					</button>
 				</div>
  			</div>
		</div>
	)
}






interface	InputComponent_TYPE {
	FirstTime : boolean,
	load : boolean,
	send : (message: string) => void
}


export default function InputComponent({FirstTime, send, load} : InputComponent_TYPE)
{
	const	text = useRef<HTMLTextAreaElement | null>(null);
    return (
    <>
        {FirstTime ?
            <First_Input text={text} send={send} />
              : 
            <RegularText load={load}  text={text} send={send}  />
        }
    </>)
}


function RegularText({text, send, load} : Shared_Type)
{

	return(
		<InputUI load={load}  text={text} send={send} />
	);
}



function    First_Input({text, send} : Shared_Type)
{

    return (
    <div className="w-full h-full flex items-center">
		<InputUI text={text} send={send} />
    </div>
    )
}