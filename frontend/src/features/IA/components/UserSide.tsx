/*


*/


interface   texts
{
    text : string;
}




export default function UserSide({ text }: texts) {
  return (
    <div className="flex justify-end px-2">
      <p className="max-w-[85%] md:max-w-[60%]
        bg-red-500/20 px-4 py-2 mt-7
        text-base md:text-lg font-medium text-lime-50
        rounded-2xl rounded-br-sm
        wrap-break-word whitespace-pre-wrap
        border border-red-400/10
        shadow-[0_0_12px_rgba(239,68,68,0.15)]">
        {text}
      </p>
    </div>
  );
}