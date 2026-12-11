

export default function Header() {
    return (
        <header className="flex w-full max-h-30 items-center justify-between bg-black px-4 py-4 text-white sm:px-8 lg:px-14 2xl:justify-around">
            <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
                Reviews
            </h1>

            <div className="flex items-center gap-3 sm:gap-6 lg:gap-11">
                <div className="flex">
                    <input
                        placeholder="search for reviews ..."
                        type="text"
                        className="w-32 rounded-l-lg bg-black px-3 py-2 text-white shadow-lg shadow-gray-700 focus:outline-none sm:w-48"
                    />
                    <button className="cursor-pointer rounded-r-lg p-2 shadow-lg shadow-gray-700 hover:bg-gray-800/40 sm:px-4">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" className="p-1 w-8 h-8" viewBox="0 0 16 16">
                            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0"/>
                        </svg>
                    </button>
                </div>

                <button className="flex  gap-2 rounded bg-red-800 px-3 py-2 text-sm font-medium transition hover:bg-red-900 sm:px-6 lg:text-meduim">
                    <span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325"/>
                        </svg>
                    </span>
                    <p className="hidden 2xl:block">Write a review</p>
                </button>
            </div>
        </header>
    );
}
