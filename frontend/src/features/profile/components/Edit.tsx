import { RxCross2 } from "react-icons/rx";
import { IoSearch } from "react-icons/io5";
import { useState, type ChangeEvent } from "react";
import type { MovieDataType, PersonDataType } from "../utils/removeFavoriteHandler";
import addFavoriteHandler from "../utils/addFavoriteHandler";
import { useEffect } from "react";
import tmdbImg from "../utils/tmdbImg";
import { useRef } from "react";

interface EditProps{
    type: string;
    closeEditTabHandler: Function;
    stateHandler: Function;
    state: string[] | PersonDataType[] | MovieDataType[];
    setNotification: Function;
}

export default function Edit({ type, closeEditTabHandler, stateHandler, state, setNotification } : EditProps) {

    const [searchInput, setSearchInput] = useState("");
    const [searchResult, setSearchResult] = useState<string[] | PersonDataType[] | MovieDataType[]>([]);
    const adding = useRef(new Set<string>());

    // generic Header text for edit tab
    function handleText() {

        if (type === "genres") {
            return "Search for a genre and add it to favorite genres list.";
        } else if (type === "actors") {
            return "Search for an actor and add it to favorite actors list."
        } else if (type === "directors") {
            return "Search for a director and add it to favorite directors list.";
        } else if (type === "movies") {
            return "Search for a movie and add it to favorite movies list.";
        }
    }

    // add favoritexxx handler and remove it from search result list
    async function handleAddFavorite(type : string, data : string | PersonDataType | MovieDataType) {
        
        if (type === "genres") {
            if (adding.current.has(data as string)) return;
            adding.current.add(data as string);
        } else {
            if (adding.current.has((data as PersonDataType | MovieDataType).id.toString())) return;
            adding.current.add((data as PersonDataType | MovieDataType).id.toString());
        }
        // add the favorite (genre, actor, director, movie) to the user's profile
        // returns true if the add was successful, false otherwise
        const success = await addFavoriteHandler(type, data, stateHandler, setNotification);

        if (type === 'genres') adding.current.delete(data as string);
        else adding.current.delete((data as PersonDataType | MovieDataType).id.toString());

        if (!success) return;

        // remove element from search result list after adding it to the favorite list
        if (type === "genres") {
            setSearchResult(prev => (prev as string[]).filter((item) => item !== data));
        } else if (type === "actors" || type === "directors") {
            setSearchResult(prev => (prev as PersonDataType[]).filter((item) => (data as PersonDataType).id !== item.id));
        } else if (type === "movies") {
            setSearchResult(prev => (prev as MovieDataType[]).filter((item) => (data as MovieDataType).id !== item.id));
        }

    }

    useEffect(() => {

        if (!searchInput.trim()) {
            setSearchResult([]);
            return;
        }

        const controller = new AbortController();
        const id = setTimeout(async () => {

            let route = `favorite-${type}/search`;

            try {
                // strip the last s like "genres" to "genre" for the query parameter
                const response = await fetch(`/api/profile/${route}?${type.substring(0, type.length - 1)}=${encodeURIComponent(searchInput)}`, { signal: controller.signal });

                if (response.ok) {
                    const dataJson : (string[] | PersonDataType[] | MovieDataType[]) = await response.json();
                    setSearchResult(dataJson)
                } else {
                    // notify for failure
                    setNotification({on: true, type: "error", message: "Failed to search for favorite " + type.substring(0, type.length - 1) + "!"})
                }
            } catch (err) {
                if ((err as Error).name === "AbortError") return;
                setNotification({on: true, type: "error", message: "Something went wrong in the backend server!"})
            }
        }, 250);

        return () => {clearTimeout(id); controller.abort()};

    }, [searchInput]);

    // search for items to add to favorite list 

    return (
        <>
            {/* black overlay full screen, overlays the ProfileSettings component page*/}
            <div
                className={`
                    absolute inset-0 bg-black/80 z-60
                    flex justify-center items-center
                    w-full h-full
                `}
            >

                {/* search box container, it has the search input and the search results */}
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
                    {/* label, Heading and description text*/}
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
                            <h1 className="font-bold text-xl">Edit favorite {type}</h1>
                            <p className="text-sm text-[#7f7d88]">{handleText()}</p>

                        </div>
                        {/* close button, remove the edit tab */}
                        <RxCross2 size={20} className="cursor-pointer" onClick={() => closeEditTabHandler(false)}/>
                    </div>

                    {/* search input, takes the search query */}
                    <div
                        className={`
                            h-10
                            rounded-md
                            bg-[#232323]
                            px-2 py-4
                            border border-[#504f56b4]
                            flex items-center gap-3
                            mb-6
                        `}
                    >  
                        <IoSearch />
                        <input
                            value={searchInput}
                            type="text" placeholder={`Search for ${type}`} 
                            className="flex-1 outline-none"
                            maxLength={100}
                            // search and update the search result list on every input change
                            onChange={(e) => setSearchInput(e.target.value)}
                        />
                    </div>

                    {/* line split, separates the search input from the search results */}
                    <div className="h-px bg-[#504f56b4] mb-6"></div>
                    
                    {/* search result container, displays the search result list */}
                    <div
                        className={`
                            h-full
                            overflow-y-auto
                            minimal-scrollbar
                            ${type === "movies" ? "flex flex-wrap gap-3" : ''}
                            mb-15 md:mb-0
                            content-start
                        `}
                    >
                        {/* genres result box, it displays the genere as a string */}
                        {
                            type === "genres" && 
                            searchResult.map((data) => {
                                // if the genre is already in the favorite list, do not display it in the search result list
                                if ((state as string[]).includes(data as string)) return null;
                                return (
                                    <div
                                        key={data as string}
                                        className={`
                                            w-full
                                            bg-[#232323]
                                            rounded-md
                                            px-4 py-2
                                            flex justify-between items-center
                                            text-white
                                            mb-2
                                        `}
                                    >
                                        <p className="text-white">{data as string}</p>
                                        {/* add button to add the genre to the favorite list */}
                                        <button 
                                            className="rounded-md border border-[#504f56b4] px-2 py-1 cursor-pointer"
                                            onClick={() => handleAddFavorite(type, data)}
                                        >
                                            add
                                        </button>
                                    </div>
                                
                                )
                            })
                        }

                        {/* actors && directors result box, it displays the actor or director names and profile pictures */}
                        {
                            (type === "actors" || type === "directors") &&
                            searchResult.map((data) => {
                                // if the actor or director is already in the favorite list, do not display it in the search result list
                                if ((state as PersonDataType[]).some((item) => item.id === (data as PersonDataType).id)) return null;
                                // if the actor or director does not have a profile picture, do not display it in the search result list
                                if ((data as PersonDataType).profilePath === null) return null;
                                return (
                                    <div
                                        key={(data as PersonDataType).id}
                                        className={`
                                            w-full
                                            bg-[#232323]
                                            rounded-md
                                            px-4 py-2
                                            flex justify-between items-center
                                            text-white
                                            mb-2
                                        `}
                                    >
                                        <div
                                            className={`
                                                flex gap-2 items-center
                                            `}
                                        >
                                            {/* actor or director profile picture, retrieve from the tmdb API */}
                                            <div className="w-14 h-14 rounded-full overflow-hidden">
                                                <img 
                                                    src={tmdbImg((data as PersonDataType).profilePath)} 
                                                    alt="person profile picture" 
                                                    className="object-cover w-full h-full"
                                                />
                                            </div>
                                            {/* actor or director name */}
                                            <p>{(data as PersonDataType).name}</p>
                                        </div>
                                        {/* add button to add the actor or director to the favorite list */}
                                        <button 
                                            className="rounded-md border border-[#504f56b4] px-2 py-1 cursor-pointer"
                                            onClick={() => handleAddFavorite(type, data)}
                                        >
                                            add
                                        </button>
                                    </div>
                                )
                            })
                        }

                        {/* movies result box, it displays the movie posters, on hover it shows the add button */}
                        {
                            type === "movies" && 
                            searchResult.map((data) => {
                                // if the movie is already in the favorite list, do not display it in the search result list
                                if ((state as MovieDataType[]).some((item) => item.id === (data as MovieDataType).id)) return null;
                                // if the movie does not have a backdrop image, do not display it in the search result list
                                if ((data as MovieDataType).backdropPath === null) return null;
                                return (
                                    <button
                                        key={(data as MovieDataType).id}
                                        className={`
                                            relative
                                            w-32 h-32
                                            rounded-md overflow-hidden
                                            text-white
                                            hover:scale-95
                                            transform transition duration-300
                                            cursor-pointer
                                            mb-2
                                            after:absolute
                                            after:inset-0
                                            after:flex
                                            after:items-center
                                            after:justify-center
                                            after:content-['Add']
                                            after:text-white
                                            after:font-bold
                                            after:text-lg
                                            after:opacity-0
                                            hover:after:opacity-100
                                            hover:after:bg-[#0000007d]
                                            after:duration-300
                                        `}
                                        onClick={() => handleAddFavorite(type, data)}
                                    >
                                        {/* movie poster */}
                                        <img src={tmdbImg((data as MovieDataType).backdropPath)} 
                                            alt="movie poster" 
                                            className="object-cover w-full h-full"
                                        />
                                    </button>
                                )
                            })
                        }
                        
                    </div>
                </div>
            </div>
        </>
    )
}