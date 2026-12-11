import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";
import { IoSearch } from "react-icons/io5";
import { RxCross2 } from "react-icons/rx";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { useEffect, useState } from "react";
import type { Page, ProfileDataType } from "../utils/searchProfiles";
import searchProfiles from "../utils/searchProfiles";
import { useNavigate } from "react-router";

export default function ProfileSearch({setNotification} : {setNotification: Function}) {

    const [moreOptionsParam, setMoreOptionsParam] = useState(false);
    const [moreOptionsOrder, setMoreOptionsOrder] = useState(false);
    const [paramFilterOption, setParamFilterOption] = useState("username");
    const [orderFilterOption, setOrderFilterOption] = useState("asc");
    const [inputValue, setInputValue] = useState("");
    const [searchResult, setSearchResult] = useState<Page | null>(null);
    const [currentPage, setCurrentPage] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {

        if (!inputValue.trim() || inputValue.trim().length > 20) {
            setSearchResult(null);
            return;
        }

        const controller = new AbortController();
        const id = setTimeout(() => {
            getPage(currentPage, controller.signal);
        }, 250);

        return () => {clearTimeout(id); controller.abort();};
    }, [inputValue, currentPage, paramFilterOption, orderFilterOption]);

    // get search results for a specific page number
    function getPage(pageNumber : number, signal: AbortSignal) {

        let formData = new FormData();
        formData.append("query", inputValue.trim());
        formData.append("page", pageNumber.toString());
        formData.append("sortBy", paramFilterOption);
        formData.append("sortDir", orderFilterOption);

        const params = new URLSearchParams({
            query: inputValue.trim(),
            page: pageNumber.toString(),
            sortBy: paramFilterOption,
            sortDir: orderFilterOption,
        });
        
        // fetch the profiles for the specific page number
        searchProfiles(params, setSearchResult, setNotification, signal);
    }

    return (
        <>
            {/* Search page container */}
            <div
                className={`
                    w-dvw h-dvh
                    text-[#aaa8b4]
                    bg-[#080b10]
                    overflow-y-auto
                    minimal-scrollbar
                `}
            >
                {/* search input section */}
                <header
                    className={`
                        relative
                        w-full h-80
                        flex
                    `}
                >
                    {/* styling background picture*/}
                    <div
                        className={`
                            w-full h-full
                            absolute inset-0
                            overflow-hidden
                        `}
                    >
                        <img src="/background.webp" alt="background picture" className="w-full h-full object-cover"/>
                    </div>
                    
                    {/* left fade */}
                    <div
                        className="
                            absolute inset-0
                            w-full h-full
                            bg-linear-to-r
                            from-[#080b10] from-20%
                            via-[#080b10cc] via-70%
                            to-transparent
                        "
                    />

                    {/* bottom fade */}
                    <div
                        className="
                            absolute inset-0
                            bg-linear-to-t
                            from-[#080b10]
                            from-0%
                            via-[#080b1000]
                            via-35%
                            to-transparent
                            to-100%
                        "
                    />

                    {/* search field */}
                    <div
                        className={`
                            relative
                            w-full h-full
                            px-10 py-4
                            flex flex-col justify-center md:gap-4 gap-2
                        `}
                    >
                        {/* Search Page Header */}
                        <h1 className="md:text-4xl text-2xl text-white font-bold">Search Users...</h1>
                        
                        {/* search input field */}
                        <div
                            className={`
                                rounded-md 
                                border border-[#242f39]
                                bg-[#131a20]
                                flex items-center gap-2
                                px-2 py-1
                                md:max-w-[65%]
                                w-fit
                            `}
                        >  
                            <IoSearch className="shrink-0"/>
                            <input
                                value={inputValue}
                                type="text" 
                                className="flex-1 outline-0"
                                onChange={(e) => {setInputValue(e.target.value); setCurrentPage(0);}}
                            />
                            {/* clear search input and search results */}
                            <RxCross2 className="cursor-pointer shrink-0" onClick={() => {setInputValue(""); setSearchResult(null);}}/>
                        </div>

                        {/* Sorting options container*/}
                        <div
                            className={`
                                flex md:gap-7 gap-3 items-center  
                            `}
                        >
                            {/* Sorting Label */}
                            <h2 className="shrink-0">Sort By: </h2>

                            {/* username, firstname, lastname */}
                            <div
                                className={`
                                    relative
                                    rounded-md
                                    border border-[#242f39]
                                    bg-[#131a20]
                                    px-2 py-1
                                    flex items-center gap-2 
                                    transition duration-300
                                `}
                            >
                                {/* Selected sorting by username, firstname, lastname option */}
                                <p>{paramFilterOption}</p>
                                {/* Arrow to show more options */}
                                {!moreOptionsParam && <IoIosArrowDown className="cursor-pointer" onClick={() => setMoreOptionsParam(!moreOptionsParam)}/>}
                                {/* Arrow to hide more options */}
                                {moreOptionsParam && <IoIosArrowUp className="cursor-pointer" onClick={() => setMoreOptionsParam(!moreOptionsParam)}/>}
                                    
                                {/* Sort by username, firstname, lastname option list */}
                                <div
                                    className={`
                                        ${moreOptionsParam
                                            ? "opacity-100 translate-y-0 pointer-events-auto"
                                            : "opacity-0 -translate-y-2 pointer-events-none"
                                        }
                                        transition-all duration-300 ease-in-out
                                        absolute top-[115%] left-0 z-80
                                        w-full
                                        rounded-md
                                        px-2 py-1
                                        cursor-pointer
                                        border border-[#242f39]
                                        bg-[#131a20] 
                                    `}
                                >
                                    <h2 className="cursor-pointer flex justify-center items-center px-2 py-1 rounded-md hover:bg-[#242f39]" onClick={() => {setMoreOptionsParam(false); setParamFilterOption("username"); setCurrentPage(0)}}>username</h2>
                                    <h2 className="cursor-pointer flex justify-center items-center px-2 py-1 rounded-md hover:bg-[#242f39]" onClick={() => {setMoreOptionsParam(false); setParamFilterOption("firstName"); setCurrentPage(0)}}>firstname</h2>
                                    <h2 className="cursor-pointer flex justify-center items-center px-2 py-1 rounded-md hover:bg-[#242f39]" onClick={() => {setMoreOptionsParam(false); setParamFilterOption("lastName"); setCurrentPage(0)}}>lastname</h2>
                                </div>
                            </div>

                            {/* Sorting options asc, desc dropdown list*/}
                            <div
                                className={`
                                    relative
                                    rounded-md
                                    border border-[#242f39]
                                    bg-[#131a20]
                                    px-2 py-1
                                    flex items-center gap-2 
                                `}
                            >
                                {/* Selected sorting asc or desc option */}
                                <p>{orderFilterOption}</p>
                                {/* Arrow to show more options */}
                                {!moreOptionsOrder && <IoIosArrowDown className="cursor-pointer" onClick={() => setMoreOptionsOrder(!moreOptionsOrder)}/>}
                                {/* Arrow to hide more options */}
                                {moreOptionsOrder && <IoIosArrowUp className="cursor-pointer" onClick={() => setMoreOptionsOrder(!moreOptionsOrder)}/>}
                                {/* Sorting options asc, desc dropdown list */}
                                <div
                                    className={`
                                        ${moreOptionsOrder
                                            ? "opacity-100 translate-y-0 pointer-events-auto"
                                            : "opacity-0 -translate-y-2 pointer-events-none"
                                        }
                                        transition-all duration-300 ease-in-out
                                        absolute top-[115%] left-0 z-80
                                        w-full
                                        rounded-md
                                        px-2 py-1
                                        cursor-pointer
                                        border border-[#242f39]
                                        bg-[#131a20] 
                                    `}
                                >
                                    <h2 className="cursor-pointer flex justify-center items-center px-2 py-1 rounded-md hover:bg-[#242f39]" onClick={() => {setMoreOptionsOrder(false); setOrderFilterOption("asc"); setCurrentPage(0);}}>asc</h2>
                                    <h2 className="cursor-pointer flex justify-center items-center px-2 py-1 rounded-md hover:bg-[#242f39]" onClick={() => {setMoreOptionsOrder(false); setOrderFilterOption("desc"); setCurrentPage(0);}}>desc</h2>
                                </div>
                            </div>
                        </div>

                    </div>
                </header>
                        
                {/* search results container */}
                <div
                    className={`
                        md:mt-6
                        w-full md:h-[55%] h-[45%]
                        px-10 py-4
                        overflow-y-auto
                        minimal-scrollbar  
                    `}
                >
                    {/* list of search result profiles  */}
                    {
                        searchResult?.content.map((data : ProfileDataType) => {
                            return (
                                // each profile search result container
                                <div
                                    key={data.username}
                                    className={`
                                        rounded-md
                                        md:px-6 md:py-6 px-3 py-3
                                        border border-[#242f39]
                                        bg-[#131a20]
                                        flex md:flex-row flex-col md:gap-0 gap-6 md:items-center justify-between
                                        md:mb-3 mb-1.5
                                    `}
                                >
                                    {/* profile data */}
                                    <div
                                        className={`
                                            flex items-center md:gap-6 gap-3
                                        `}
                                    >
                                        {/* profile picture container */}
                                        <div className="md:w-30 md:h-30 w-20 h-20 rounded-full border border-[#242f39] overflow-hidden shrink-0">
                                            {/* profile picture, if not available, show default image */}
                                            <img src={data.profilePictureUrl !== null ? "/api/profile/resources/" + data.profilePictureUrl : "/profile-pic.webp"} alt="profile picture" className="w-full h-full object-cover"/>
                                        </div>

                                        {/* profile firstname, lasname, bio */}
                                        <div
                                            className={`
                                                flex flex-col
                                                md:max-w-50 max-w-40
                                            `}
                                        >
                                            <h2 className="text-white font-bold text-sm wrap-anywhere">{data.firstName || "Unknown"} {data.lastName || "Unknown"}</h2>
                                            <p className="text-[#aaa8b4] md:text-sm text-[10px] wrap-anywhere">@{data.username || "Unknown"}</p>
                                            <p className="text-[#aaa8b4] md:text-sm text-[10px] wrap-anywhere">{data.bio || "No bio available"}</p>
                                        </div>
                                    </div>

                                    {/* view profile button */}
                                    <div
                                        className={`
                                            px-4 py-2
                                            rounded-md
                                            border border-[#242f39]
                                            bg-[#131a20]
                                            flex items-center justify-between gap-2
                                            cursor-pointer
                                            
                                        `}
                                        // navigate to the profile page of the user when clicked
                                        onClick={() => navigate("/profile/" + data.username)}
                                    >
                                        <h3 className="select-none text-white">view profile</h3>
                                        <MdKeyboardArrowRight />
                                    </div>
                                </div>
                            )
                        })
                    }
                    
                </div>

                {/* paggination buttons */}
                {
                    // only show paggination buttons if there are search results 
                    // and the total pages is greater than 0
                    searchResult && searchResult.totalPages > 0 && 
                    <div
                        className={`
                            w-full
                            flex justify-center items-center gap-6
                            pt-2 md:pt-0
                            md:mb-20 mb-6
                        `}
                    >
                        {/* previous page button */}
                        <button
                            disabled={currentPage === 0}
                            className={`
                                px-3 py-1.5
                                rounded-md
                                border border-[#242f39]
                                hover:bg-[#131a20]
                                transition duration-300
                                flex items-center justify-between gap-2
                                cursor-pointer
                                ${currentPage === 0 ? "opacity-50 pointer-events-none" : ""}
                            `}
                            onClick={() => {setCurrentPage(currentPage - 1)}}
                        >
                            <MdKeyboardArrowLeft />
                            <h3 className="select-none text-white">Previous</h3>
                        </button>

                        <p className="select-none" >Page {currentPage + 1} of {searchResult?.totalPages}</p>

                        {/* next page button */}
                        <button
                            disabled={currentPage + 1 === searchResult?.totalPages}
                            className={`
                                px-3 py-1.5
                                rounded-md
                                border border-[#242f39]
                                hover:bg-[#131a20]
                                transition duration-300
                                flex items-center justify-between gap-2
                                cursor-pointer
                                ${currentPage + 1 === searchResult?.totalPages ? "opacity-50 pointer-events-none" : ""}
                            `}
                            onClick={() => {setCurrentPage(currentPage + 1)}}
                        >
                            <h3 className="select-none text-white">Next</h3>
                            <MdKeyboardArrowRight />
                        </button>
                    </div>
                }
            </div>
        </>
    )
}