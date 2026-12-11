import { RxCross2 } from "react-icons/rx";
import type { MovieDataType, PersonDataType } from "../utils/removeFavoriteHandler";
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";
import { useRef, useState, useEffect } from "react";
import type { DataPageType } from "./ShowMore";
import tmdbImg from "../utils/tmdbImg";

interface ViewAllProps {
    type : string | null;
    closeTabHandler : Function;
    setNotification : Function;
    username? : string;
}

export default function ViewAll({type, closeTabHandler, setNotification, username} : ViewAllProps) {

    const [totalPages, setTotalPages] = useState(0);
    const [currentPage, setCurrentPage] = useState(0);
    const [data, setListData] = useState<MovieDataType[] | PersonDataType[] | string[] | null>(null);
    const loading = useRef(false);  

    // get user data page on component mount
    useEffect(() => {

        async function getData() {

            try {
                const data : DataPageType | null = await getDataPage(0);
                if (data) {
                    setTotalPages(data.totalPages);
                    setListData(data.data);
                    setCurrentPage(data.pageNumber);
                }
            } catch(err) {
                setNotification({on: true, type: "error", message: "Error fetching data"});
            }
        }

        getData();

    }, [])

    // get user data by page number
    async function getDataPage(page: number) {

        let route = "";
        if (type === "genres") {
            route = "/favorite-genres";
        } else if (type === "actors") {
            route = "/favorite-actors";
        } else if (type === "directors") {
            route = "/favorite-directors";
        } else if (type === "movies") {
            route = "/favorite-movies";
        }

        try {
            const response = await fetch("/api/profile" + route + "?page=" + page + "&username=" + encodeURIComponent(username || ""));
            if (response.ok) {
                const data = await response.json();
                return data as DataPageType;
            } else {
                const errmsg = await response.json();
                setNotification({on: true, type: "error", message: errmsg.message || "Error fetching data"});
                return null;
            }
        } catch(err) {
            setNotification({on: true, type: "error", message: "Error fetching data"});
            return null;
        }
    }

    // pagination next/prev buttons handler
    async function getPage(page: number) {

        if (page < 0 || page >= totalPages || loading.current) {
            return;
        }
        loading.current = true;
        const data = await getDataPage(page);

        if (data) {
            setListData(data.data);
            setCurrentPage(data.pageNumber);
            setTotalPages(data.totalPages);
        }
        loading.current = false;
    }
    return (
        <>
            {/* black overlay full screen */}
            <div
                className={`
                    absolute inset-0 bg-black/80 z-60
                    flex justify-center items-center
                    w-full h-full
                `}
            >
            
                {/* list box */}
                <div
                    className={`
                        md:w-[40%] md:h-[50%] w-full h-full
                        bg-[#141414]
                        border border-[#504f56b4]
                        rounded-md
                        px-6 py-4
                        flex flex-col
                    `}
                >
                    {/* label */}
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
                            <h1 className="font-bold text-xl">List of favorite {type}</h1>
                        </div>
                        <RxCross2 size={20} className="cursor-pointer" onClick={() => closeTabHandler(false)}/>
                    </div>
                
                    {/* line split */}
                    <div className="h-px bg-[#504f56b4] mb-6"></div>

                    {/* list of items */}
                    <div
                        className={`
                            flex-1 flex flex-wrap gap-3
                            overflow-auto minimal-scrollbar
                        `}
                    >
                        {
                            type === "movies" && data?

                                (data as MovieDataType[]).map((movie : MovieDataType) => {
                                    return (
                                        <div
                                            key={movie.id}
                                            className={`
                                                flex flex-col justify-center items-center gap-1.5
                                                w-40 h-60
                                                px-3 py-5
                                                rounded-md
                                                bg-[#2d2c30]
                                            `}
                                        >
                                            <div 
                                                className={`
                                                    w-[95%] h-[80%]
                                                    overflow-hidden
                                                    rounded-md
                                                `}
                                            >
                                                <img 
                                                    src={tmdbImg((movie as MovieDataType).backdropPath)} 
                                                    alt="movie poster" 
                                                    className="w-full h-full object-cover" />
                                            </div>
                                            <h2 className="text-white font-bold text-[12px] text-center">{movie.title}</h2>
                                        </div>
                                    )
                                })

                            : (type === "actors" || type === "directors") && data?
                                (data as PersonDataType[]).map((person : PersonDataType) => {
                                    return (
                                        <div
                                            key={person.id}
                                            className={`
                                                flex flex-col justify-center items-center gap-1.5
                                                w-40 h-60
                                                px-3 py-5
                                                rounded-md
                                                bg-[#2d2c30]
                                            `}
                                        >
                                            <div 
                                                className={`
                                                    w-25 h-25
                                                    overflow-hidden
                                                    rounded-full
                                                    border border-[#504f56b4]
                                                `}
                                            >
                                                <img src={tmdbImg((person as PersonDataType).profilePath)} 
                                                    alt="profile picture" 
                                                    className="w-full h-full object-cover" 
                                                />
                                            </div>
                                            <h2 className="text-white font-bold text-[12px] text-center">{person.name}</h2>
                                        </div>
                                    )
                                }) 
                            : null
                        }
                    </div>
                    {/* pagination */}
                    {
                        totalPages > 1 && 
                        <div
                            className={`
                                flex w-full justify-center items-center gap-4
                                select-none
                                text-sm
                                mt-4
                            `}
                        >
                            <button
                                disabled={currentPage === 0}
                                className={`
                                    px-3 py-1
                                    rounded-md
                                    border border-[#242f39]
                                    hover:bg-[#131a20]
                                    transition duration-300
                                    flex items-center justify-between gap-2
                                    cursor-pointer
                                    ${currentPage === 0 ? "pointer-events-none opacity-50" : ""}
                                `}
                                onClick={() => {getPage(currentPage - 1)}}
                            >
                                <MdKeyboardArrowLeft className="text-white" />
                                <h3 className="select-none text-white">Previous</h3>
                            </button>
                            <p className="select-none text-white">page {currentPage + 1} of {totalPages}</p>
                            <button
                                disabled={currentPage + 1 >= totalPages}
                                className={`
                                    px-3 py-1
                                    rounded-md
                                    border border-[#242f39]
                                    hover:bg-[#131a20]
                                    transition duration-300
                                    flex items-center justify-between gap-2
                                    cursor-pointer
                                    ${currentPage + 1 >= totalPages ? "pointer-events-none opacity-50" : ""}
                                `}
                                onClick={() => {getPage(currentPage + 1)}}
                            >
                                <h3 className="select-none text-white">Next</h3>
                                <MdKeyboardArrowRight className="text-white" />
                            </button>
                        </div>
                    }
                </div>
            </div>
        </>
    )
}