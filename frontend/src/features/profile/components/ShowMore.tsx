import { RxCross2 } from "react-icons/rx";
import type { MovieDataType, PersonDataType } from "../utils/removeFavoriteHandler";
import { useEffect, useRef, useState } from "react";
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";

interface ShowMoreProps {
    type : null | string;
    closeShowMoreTabHandler : Function;
    removeHandler : Function
    setNotification : Function;
    setFetchDataAgain : (prev : boolean) => void;
    fetchDataAgain : boolean;
}

export interface DataPageType {
    pageNumber: number;
    totalPages: number;
    data: MovieDataType[] | PersonDataType[] | string[];
}
// component to show the list of favorite (genre, actor, director, movie) for the user
export default function ShowMore({type, closeShowMoreTabHandler, removeHandler, setNotification, setFetchDataAgain, fetchDataAgain} : ShowMoreProps) {

    const [totalPages, setTotalPages] = useState(0);
    const [currentPage, setCurrentPage] = useState(0);
    const [listData, setListData] = useState<MovieDataType[] | PersonDataType[] | string[] | null>(null);
    const loading = useRef(false);
    const [somethingRemoved, setSomethingRemoved] = useState(false);

    // remove the data from the list shown in the pop-up tab and from the backend
    async function removeShowMoreData(type : string, data : string | PersonDataType | MovieDataType) {
        const success = await removeHandler(type, data);
        if (!success) return;

        setSomethingRemoved(true);

        let page = await getDataPage(currentPage);
        if (page && page.data.length === 0 && currentPage > 0) {
            page = await getDataPage(currentPage - 1);
        }
        if (page) {
            setListData(page.data);
            setTotalPages(page.totalPages);
            setCurrentPage(page.pageNumber);
        }
    }

    // get first page data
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

    function closeShowMoreTab() {
        if (somethingRemoved) {
            setFetchDataAgain(!fetchDataAgain);
        }
        closeShowMoreTabHandler();
    }

    // get a specific page data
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
            const response = await fetch("/api/profile" + route + "?page=" + page);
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

    // get next/prev page buttons handler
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
            {/* black overlay full screen, it ovelays the profile settings page */}
            <div
                className={`
                    absolute inset-0 bg-black/80 z-60
                    flex justify-center items-center
                    w-full h-full
                `}
            >

                {/* list box container */}
                {/* it contains the list of favorite items */}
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
                    {/* Header label for the list container */}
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
                            {/* Dynamic label for the list container */}
                            <h1 className="font-bold text-xl">List of favorite {type}</h1>
                        </div>
                        {/* close button to unmount the show more component */}
                        <RxCross2 size={20} className="cursor-pointer" onClick={() => closeShowMoreTab()}/>
                    </div>

                    {/* line split, separates the header from the list */}
                    <div className="h-px bg-[#504f56b4] mb-6"></div>

                    {/* list data container */}
                    <div
                        className={`
                            h-full
                            content-start
                            overflow-y-auto
                            minimal-scrollbar
                            flex flex-row flex-wrap gap-3
                            mb-15 md:mb-0
                        `}
                    >
                        {
                            // display the list of favorite items based on the type (genre, actor, director)
                            (type === "genres" || type === "actors" || type === "directors") &&
                            listData?.map((data) => {
                                return (
                                    <div
                                        key={type === "genres" ? (data as string) : (data as PersonDataType).id}
                                        className={`
                                            w-fit
                                            h-fit
                                            py-1.5 px-4
                                            rounded-md
                                            bg-[#504f56]
                                            text-white text-sm
                                            flex gap-2 items-center
                                        `}
                                    >
                                        {/* display the name of the favorite item, it can be a genre name or an actor/director name */}
                                        <p className="select-none">{type === "genres" ? (data as string) : (data as PersonDataType).name}</p>
                                        {/* remove button to remove the favorite item from the list */}
                                        <RxCross2 
                                            className="cursor-pointer"
                                            onClick={() => removeShowMoreData(type, data)}
                                        />
                                    </div>
                                )
                            })
                        }
                        {
                            // display the list of favorite movies
                            type === "movies" &&
                            listData?.map(data => {
                                return (
                                    <div
                                        key={(data as MovieDataType).id}
                                        className={`
                                            relative
                                            w-fit max-w-30 h-fit
                                            py-3 px-1
                                            rounded-md
                                            border border-[#504f56]
                                            text-white text-sm
                                            flex flex-col justify-center items-center gap-1
                                        `}
                                    >
                                        <div
                                            className={`
                                                w-24 h-40 overflow-hidden
                                                rounded-md
                                            `}
                                        >
                                            {/* movie poster, if no poster is available, display a default image */}
                                            <img 
                                            src={(data as MovieDataType).backdropPath !== null ? "https://image.tmdb.org/t/p/w500" + (data as MovieDataType).backdropPath : "/No_image_poster.png"} alt="movie poster" className="object-cover w-full h-full"/>
                                        </div>
                                        {/* display the movie title */}
                                        <p className="select-none font-bold text-center"> {(data as MovieDataType).title}</p>
                                        {/* remove button to remove the favorite movie from the list */}
                                        <button
                                            className={`
                                                px-3 py-1
                                                 bg-[#504f5685]
                                                rounded-md
                                                cursor-pointer
                                            `}
                                            onClick={() => {removeShowMoreData(type, data)}}
                                        >
                                            remove
                                        </button>
                                    </div>
                                )
                            })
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
                                <MdKeyboardArrowLeft />
                                <h3 className="select-none text-white">Previous</h3>
                            </button>
                            <p className="select-none">page {currentPage + 1} of {totalPages}</p>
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
                                <MdKeyboardArrowRight />
                            </button>
                        </div>
                    }
                </div>
            </div>
        </>
    )
}