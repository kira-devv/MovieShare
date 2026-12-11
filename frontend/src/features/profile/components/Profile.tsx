import { MdMovieFilter } from "react-icons/md";
import { FaRegStar } from "react-icons/fa";
import { FiBarChart2 } from "react-icons/fi";
import { useEffect, useRef, useState } from "react";
import { TbChairDirector } from "react-icons/tb";
import { FaFilm, FaMasksTheater, FaStar } from "react-icons/fa6";
import ViewAll from "./ViewAll";
import StarsBuilder from "./StarsBuilder";
import type { MovieDataType, PersonDataType } from "../utils/removeFavoriteHandler";
import getFavoriteHandler from "../utils/getFavoriteHandler";
import { useNavigate, useParams } from "react-router";
import tmdbImg from "../utils/tmdbImg";

// Interface has all user profile information 
export interface UserProfileType {
    username : string;
    firstName : string;
    lastName : string;
    bio : string;
    profilePictureUrl : string;
    backgroundPictureUrl : string;
    createdAt: string;
    favoriteGenres: string[];
    favoriteActors: number[] | PersonDataType[] | null;
    favoriteDirectors: number[] | PersonDataType[] | null;
    favoriteMovies: number[] | MovieDataType[] | null;
    watchedMovies: number[] | MovieDataType[];
}

// interface has all the review information for a user
interface ReviewType {
    movieId : number;
    rating : number;
    reviewText : string;
    createdAt : string;
    movieData : MovieDataType | undefined;
}

interface RatingDistributionType {
    "1" : number;
    "2" : number;
    "3" : number;
    "4" : number;
    "5" : number;
}

// interface has all the stats information for a user
interface StatsType {
    recentReviews : ReviewType[];
    topRatedReviews : ReviewType[];
    averageRating : number;
    ratingDistribution : RatingDistributionType;
    totalReviews : number;
}

export default function Profile({userUsername, setNotification, ws} : {userUsername : string, setNotification: Function, ws : WebSocket | null}) {

    const [userData, setUserData] = useState<UserProfileType | null>(null);
    const [userStats, setUserStats] = useState<StatsType | null>(null);
    const [actorsIds, setActorsIds] = useState<number[]>([]);
    const [moviesIds, setMoviesIds] = useState<number[]>([]);
    const [directorsIds, setDirectorsIds] = useState<number[]>([]);
    const [viewAll, setViewAll] = useState(false);
    const viewAllType = useRef<string | null>(null);
    const userprofilepath = useParams().username;
    const [isFriend, setIsFriend] = useState<boolean | null>(null);
    const isAddingFriend = useRef(false);
    const isRemovingFriend = useRef(false);

    const navigate = useNavigate();

    // effect registers a websocket event listener 
    // to listen for friend added and removed events
    useEffect(() => {
        if (!ws || !userData) return;

        function handler(event : MessageEvent) {

            try {
                const payload = JSON.parse(event.data);
    
                if (payload.kind === "friend_added" && userData?.username === payload.username) {
                    setIsFriend(true);
                } else if (payload.kind === "friend_removed" && userData?.username === payload.username) {
                    setIsFriend(false)
                }

            } catch {}
        }

        ws.addEventListener('message', handler);
        return () => ws.removeEventListener('message', handler);
    }, [userData, ws])

    // check if the user is a friend or not
    useEffect(() => {

        async function checkFriendShip() {
            try {
                if (!userUsername) return;
                if (userprofilepath === "me" || userprofilepath === userUsername) return;
                const response = await fetch('/api/chat/friends/check?user_b=' + encodeURIComponent(userprofilepath as string), {
                    method: 'POST',
                });
                
                if (response.ok) {
                    const data = await response.json();
                    setIsFriend(data.is_friend);
                }
                else {
                    setNotification({on: true, type: "error", message: "Failed to check friend status!"})
                }

            } catch (err) {
                setNotification({on: true, type: "error", message: "Failed to check friend status!"})
            }
        }
        
        checkFriendShip();

    }, [userprofilepath, userUsername])

    // add friend functionality
    async function addFriend() {

        if (isAddingFriend.current) return;
        isAddingFriend.current = true;
        try {

            const response = await fetch('/api/chat/friends/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_b: userprofilepath }),
            });

            if (response.ok) {
                setIsFriend(true);
                setNotification({on: true, type: "success", message: "Friend added successfully!"})
            } else {
                setNotification({on: true, type: "error", message: "Failed to add friend!"})
            }

        } catch (err) {
            setNotification({on: true, type: "error", message: "Failed to add friend!"})
        } finally {
            isAddingFriend.current = false;
        }
    }

    // remove friend functionality
    async function removeFriend() {

        if (isRemovingFriend.current) return;
        isRemovingFriend.current = true;
        try {

            const response = await fetch('/api/chat/friends/delete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_b: userprofilepath }),
            });

            if (response.ok) {
                setIsFriend(false);
                setNotification({on: true, type: "success", message: "Friend removed successfully!"})
            } else {
                setNotification({on: true, type: "error", message: "Failed to remove friend!"})
            }
        } catch (err) {
            setNotification({on: true, type: "error", message: "Failed to remove friend!"})
        } finally {
            isRemovingFriend.current = false;
        }
    }

    // fetch user data
    useEffect(() => {
        
        async function getUserData() {
            
            const username = userprofilepath;

            try {
                const userProfileResponse = await fetch("/api/profile/" + username);
                
                if (userProfileResponse.ok) {
                    const dataJson : UserProfileType = await userProfileResponse.json(); 
                    
                    const { favoriteDirectors, favoriteActors, favoriteMovies } = dataJson;
                    setActorsIds(favoriteActors as number[]);
                    setDirectorsIds(favoriteDirectors as number[]);
                    setMoviesIds(favoriteMovies as number[]);

                    dataJson.favoriteDirectors = null;
                    dataJson.favoriteActors = null;
                    dataJson.favoriteMovies = null;
                    setUserData(dataJson);
                    
                } else {
                    setNotification({on: true, type: "error", message: "Failed to get user data!"});
                }

            } catch (err) {
                setNotification({on: true, type: "error", message: "Something went wrong in the backend server!"})
            }
        }

        getUserData();

    }, [userprofilepath]);

    // get favorite actors
    useEffect(() => {
        
        async function getFavoriteActors() {
            if (actorsIds === null || userData === null) return;
            try {
                const favoriteActorsList : PersonDataType[] = await getFavoriteHandler(actorsIds, "favorite-actors", setNotification)
                setUserData(prev => ({...prev as UserProfileType, favoriteActors: favoriteActorsList}));
            } catch(err) {
                setNotification({on: true, type: "error", message: "Failed to get favorite actors!"})
            }
        }

        getFavoriteActors();
    }, [actorsIds])

    // get favorite movies
    useEffect(() => {
        
        async function getFavoriteMovies() {
            if (userData === null || moviesIds === null) return;
            try {
                const favoriteMoviesList : MovieDataType[] = await getFavoriteHandler(moviesIds, "favorite-movies", setNotification)
                setUserData(prev => ({...prev as UserProfileType, favoriteMovies: favoriteMoviesList}));
            } catch(err) {
                setNotification({on: true, type: "error", message: "Failed to get favorite movies!"})
            }
        }

        getFavoriteMovies();
    }, [moviesIds])

    // get favorite directors
    useEffect(() => {
        
        async function getFavoriteDirectors() {
            if (userData === null || directorsIds === null) return;
            try {
                const favoriteDirectorsList : PersonDataType[] = await getFavoriteHandler(directorsIds, "favorite-directors", setNotification)
                setUserData(prev => ({...prev as UserProfileType, favoriteDirectors: favoriteDirectorsList}));
            } catch(err) {
                setNotification({on: true, type: "error", message: "Failed to get favorite directors!"})
            }
        }

        getFavoriteDirectors();
    }, [directorsIds])

    // fetch user stats
    useEffect(() => {
        
        async function getUserStats() {

            const username = userprofilepath;

            let route = "";
            if (username !== "me") {
                route = "/" + username;
            }

            try {

                const response = await fetch("/api/profile/stats" + route);

                if (response.ok) {

                    const dataJson : StatsType = await response.json();

                    const recentReviewsMovieData : MovieDataType[] = await getFavoriteHandler(dataJson.recentReviews.map(review => (review as ReviewType).movieId), "favorite-movies", setNotification, true);
                    const topRatedReviewsMovieData : MovieDataType[] = await getFavoriteHandler(dataJson.topRatedReviews.map(review => (review as ReviewType).movieId), "favorite-movies", setNotification, true);

                    dataJson.recentReviews = dataJson.recentReviews.map(review => {return {...review, movieData: recentReviewsMovieData.find(m => m.id === review.movieId)}});
                    dataJson.topRatedReviews = dataJson.topRatedReviews.map(review => {return {...review, movieData: topRatedReviewsMovieData.find(m => m.id === review.movieId)}});

                    setUserStats(dataJson);
                } else {
                    setNotification({on: true, type: "error", message: "Failed to get user stats!"});
                }
            } catch (err) {
                setNotification({on: true, type: "error", message: "Something went wrong in the backend server!"})
            }
        }

        getUserStats()
    }, [userprofilepath])

    // format date from 2024:11:23T12:00 to Mar 12, 2023
    function handleDate(dateString : string) {
        const date = new Date(dateString);

        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        })
    }
    
    function handleViewAll(type : string) {

        viewAllType.current = type;
        setViewAll(true);
    }

    // calculate rating distribution
    function calculateWidthForRating(rating : 1 | 2 | 3 | 4 | 5) {

        const ratingPerc = userStats && userStats.ratingDistribution[rating] ? (userStats.ratingDistribution[rating] * 100) / userStats.totalReviews : 0;

        return Math.round(ratingPerc);
    }

    return (
        <>
            {/* view all tab */}
            {
                viewAll && 
                <ViewAll 
                    type={viewAllType.current} 
                    closeTabHandler={setViewAll} 
                    setNotification={setNotification}
                    username={userprofilepath as string}
                />
                
            }
            <div
                className={`
                    w-dvw h-dvh
                    text-[#aaa8b4]
                    bg-[#080b10]
                    overflow-y-auto
                    minimal-scrollbar
                `}
            >
                {/* profile simple data */}
                <header
                    className={`
                        relative
                        w-full lg:h-80 px-6 py-8 lg:p-0
                        flex lg:flex-row flex-col justify-center lg:gap-0 gap-4
                    `}
                >
                    {/* background picture*/}
                    <div
                        className={`
                            w-full h-full
                            absolute inset-0
                            overflow-hidden
                        `}
                    >
                        <img src={userData?.backgroundPictureUrl ? "/api/profile/resources/" + userData?.backgroundPictureUrl : "/background.webp"} alt="background picture" className="w-full h-full object-cover"/>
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

                    {/* profile pic, first & last name, bio, profile pic */}
                    <div
                        className={`
                            flex lg:gap-4 gap-4 items-center lg:justify-start justify-center flex-1
                            relative z-50
                            lg:ml-30 ml-5
                        `}
                    >
                        {/* profile picture */}
                        <div
                            className={`
                                shrink-0
                                lg:w-30 lg:h-30 w-20 h-20 
                                overflow-hidden
                                rounded-full
                            `}
                        >
                            <img src={userData?.profilePictureUrl ? "/api/profile/resources/" + userData?.profilePictureUrl : "/profile-pic.webp"} alt="profile picture" className="w-full h-full object-cover"/>
                        </div>
                        
                        {/* profile data */}
                        <div
                            className={`
                                flex flex-col gap-1
                            `}
                        >
                            {/* firstname && lastname */}
                            <div className="flex flex-wrap gap-1 lg:text-xl text-[13px] text-white font-bold">
                                <h1>{userData?.firstName || "Unknown"}</h1>
                                <h1>{userData?.lastName || "Unknown"}</h1>
                            </div>
                            <h2 className="text-[#aaa8b4] lg:text-[12px] text-[10px]">@{userData?.username || "Unknown"}</h2>
                            {/* bio */}
                            <p
                                className={`
                                    lg:max-w-50 max-w-80 lg:text-[12px] text-[10px] wrap-anywhere
                                `}
                            >
                                {userData?.bio || "No bio available"}
                            </p>
                            {/* add | block frined button */}
                            {
                                userData && userData.username !== userUsername && isFriend !== null ?
                                    <button
                                        className={`
                                            ${isFriend ? "bg-[#7b0606] hover:bg-[#7b0606cc]" : "bg-[#0c800c] hover:bg-[#0c800cce]"}
                                            transition duration-300 ease-in-out
                                            py-1 px-2
                                            rounded-md
                                            w-fit
                                            text-[10px] text-white
                                        `}
                                        onClick={isFriend ? () => removeFriend() : () => addFriend()}
                                    > 
                                        <p>{isFriend ? "Remove Friend" : "Add Friend"}</p>
                                    </button>
                                : 
                                    null
                            }
                        </div>
                    </div>

                    {/* profile simple stats */}
                    <div
                        className={`
                            relative z-50
                            flex flex-col flex-1 justify-end lg:items-end items-center
                        `}
                    >
                        {/* stats container */}
                        <div
                            className={`
                                flex items-center lg:justify-end justify-center
                                lg:mr-8
                            `}
                        >
                            {/* movies watched */}
                            <div
                                className={`
                                    flex flex-col items-center justify-center gap-0.5
                                    lg:p-8 p-4
                                `}
                            >
                                <MdMovieFilter size={24}/>
                                <h2 className="text-white font-bold text-2xl">{userData?.watchedMovies.length || 0}</h2>
                                <h1 className="text-[13px] whitespace-nowrap">Movies Watched</h1>
                            </div>

                            {/* line brake */}
                            <div
                                className="h-17 w-px bg-[#76747d]"
                            />

                            {/* average rating*/}
                            <div
                                className={`
                                    flex flex-col items-center justify-center gap-0.5
                                    lg:p-8 p-4
                                `}
                            >
                                <FaRegStar size={24}/>
                                <h2 className="text-white font-bold text-2xl">{userStats?.averageRating.toFixed(1) || 0}</h2>
                                <h1 className="text-[13px] whitespace-nowrap">Average Rating</h1>
                            </div>
                        </div>
                    </div>
                </header>
                
                {/* top movies, actors, genres and directors */}
                <div
                    className={`
                        grid xl:grid-cols-4 lg:grid-cols-2 gap-3
                        w-full h-fit
                        px-6
                        mb-6
                    `}
                >
                    {/* top genres */}
                    <div
                        className={`
                            rounded-md
                            flex flex-col flex-1
                            bg-[#15191f]
                            px-4 py-6
                        `}
                    >
                        {/* label */}
                        <header
                            className="flex gap-1.5 items-center text-[18px] mb-6"
                        >
                            <FiBarChart2 />
                            <h1 className="text-white font-bold">Top Genres</h1>
                        </header>
                        
                        {/* genres */}
                        <div
                            className={`
                                h-60 overflow-y-auto
                                minimal-scrollbar
                                mb-6

                            `}
                        >
                            {
                                userData?.favoriteGenres && userData?.favoriteGenres.length > 0 ?
                                    (userData?.favoriteGenres as string[]).map((genre, i) => {
                                        return (
                                            <div
                                                key={genre}
                                                className="flex gap-3 items-center mb-3"
                                            >
                                                <div className="rounded-full w-3.5 h-3.5 bg-[#1e2429] p-2.5 flex justify-center items-center">{i + 1}</div>
                                                <p className="text-white">{genre}</p>
                                            </div>
                                        )
                                    })
                                :
                                    <div
                                        className={`
                                            flex flex-1
                                            justify-center items-center
                                            h-60
                                        `}
                                    >
                                        <h1 className="text-white font-bold">No favorite genres</h1>
                                    </div>
                            }

                        </div>
                    </div>

                    {/* top directors */}
                    <div
                        className={`
                            rounded-md
                            flex flex-col flex-1 
                            min-h-65
                            bg-[#15191f]
                            px-4 py-6
                        `}
                    >

                        {/* label */}
                        <header
                            className="flex gap-1.5 items-center text-[18px] mb-6"
                        >
                            <TbChairDirector />
                            <h1 className="text-white font-bold">Favorite Directors</h1>
                        </header>

                        {/* director data */}
                        {
                            userData?.favoriteDirectors && userData?.favoriteDirectors.length > 0 ? 
                            <>
                                <div
                                    className={`
                                        flex flex-col flex-1 gap-3
                                        justify-center items-center
                                        text-white
                                        mb-6
                                    `}
                                >   
                                    <div
                                        className="w-40 h-40 overflow-hidden rounded-full border"
                                    >
                                        <img 
                                            src={tmdbImg((userData.favoriteDirectors as PersonDataType[])[0].profilePath)} 
                                            alt="director picture" 
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    
                                    <h2 className="font-bold text-center">{(userData.favoriteDirectors as PersonDataType[])[0].name || "Unknown Director"}</h2>
                                </div>

                                <button
                                    className={`
                                        py-1 px-2 
                                        border 
                                        rounded-md 
                                        w-fit 
                                        cursor-pointer
                                        border-[#504f56b4] text-white
                                    `}
                                    onClick={() => handleViewAll("directors")}
                                >
                                    <p>view all</p>
                                </button>
                            </>
                            :
                            <div
                                className={`
                                    flex flex-1
                                    justify-center items-center
                                    text-white
                                    mb-6
                                `}
                            >
                                <h2 className="font-bold">No favorite directors</h2>
                            </div>
                        }
                            
                    </div>

                    {/* top actors */}
                    <div
                        className={`
                            rounded-md
                            flex flex-col flex-1 
                            min-h-65
                            bg-[#15191f]
                            px-4 py-6
                        `}
                    >

                        {/* label */}
                        <header
                            className="flex gap-1.5 items-center text-[18px] mb-6"
                        >
                            <FaMasksTheater />
                            <h1 className="text-white font-bold">Favorite Actors</h1>
                        </header>

                        {/* actor data */}
                        {
                            userData?.favoriteActors && userData?.favoriteActors.length > 0 ? 
                            <>
                                <div
                                    className={`
                                        flex flex-col flex-1 gap-3
                                        justify-center items-center
                                        text-white
                                        mb-6
                                    `}
                                >   
                                    <div
                                        className="w-40 h-40 overflow-hidden rounded-full border"
                                    >
                                        <img 
                                            src={tmdbImg(((userData.favoriteActors as PersonDataType[])[0].profilePath))} 
                                            alt="actors picture" 
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    
                                    <h2 className="font-bold text-center">{(userData.favoriteActors as PersonDataType[])[0].name || "Unknown Actor"}</h2>
                                </div>

                                <button
                                    className={`
                                        py-1 px-2 
                                        border 
                                        rounded-md 
                                        w-fit 
                                        cursor-pointer
                                       border-[#504f56b4] text-white
                                    `}
                                    onClick={() => handleViewAll("actors")}
                                >
                                    <p>view all</p>
                                </button>
                            </>
                            :
                            <div
                                className={`
                                    flex flex-1
                                    justify-center items-center
                                    text-white
                                    mb-6
                                `}
                            >
                                <h2 className="font-bold">No favorite actors</h2>
                            </div>
                        }
                            
                    </div>

                    {/* top movies */}
                    <div
                        className={`
                            rounded-md
                            flex flex-col flex-1 
                            min-h-65
                            bg-[#15191f]
                            px-4 py-6
                        `}
                    >

                        {/* label */}
                        <header
                            className="flex gap-1.5 items-center text-[18px] mb-6"
                        >
                            <FaFilm />
                            <h1 className="text-white font-bold">Top Movies</h1>
                        </header>

                        {/* movie data */}
                        {
                            userData?.favoriteMovies && userData?.favoriteMovies.length > 0 ? 
                            <>
                                <div
                                    className={`
                                        flex flex-col flex-1 gap-3
                                        justify-center items-center
                                        text-white
                                        mb-6
                                    `}
                                >   
                                    <div
                                        className="w-[95%] h-45 overflow-hidden rounded-md"
                                    >
                                        <img 
                                            src={tmdbImg((userData.favoriteMovies as MovieDataType[])[0].backdropPath)} 
                                            alt="movies poster" 
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    
                                    <h2 className="font-bold text-center">{(userData.favoriteMovies as MovieDataType[])[0].title || "Unknown Movie"}</h2>
                                </div>

                                <button
                                    className={`
                                        py-1 px-2 
                                        border 
                                        rounded-md 
                                        w-fit 
                                        cursor-pointer
                                       border-[#504f56b4] text-white
                                    `}
                                    onClick={() => handleViewAll("movies")}
                                >
                                    <p>view all</p>
                                </button>
                            </>
                            :
                            <div
                                className={`
                                    flex flex-1
                                    justify-center items-center
                                    text-white
                                    mb-6
                                `}
                            >
                                <h2 className="font-bold">No favorite movies</h2>
                            </div>
                        }
                            
                    </div>
                </div>

                {/* rating distribution && recent activity */}
                <div
                    className={`
                        grid grid-cols-1 lg:grid-cols-2
                        gap-3
                        w-full
                        min-w-0
                        h-fit
                        px-6
                        mb-6
                    `}
                >
                    {/* rating distribution */}
                    <div
                        className={`
                            rounded-md
                            flex flex-col flex-1
                            bg-[#15191f]
                            px-4 py-3
                            min-h-65
                        `}
                    >
                        {/* label */} 
                        <h2 className="font-bold text-white mb-6">Rating Distribution</h2>
                        
                        {/* 5 star ratings */}
                        <div
                            className={`
                                flex items-center gap-2 mb-3
                            `}
                        >
                            <h2>5</h2>
                            <FaStar size={20} className="text-[#f5c518]"/>
                            <div
                                className={`
                                    flex-1 min-w-0 h-2 
                                    rounded-full
                                    bg-[#504f56b4]
                                `}
                            >
                                <div
                                    className={`
                                        h-full
                                        rounded-full
                                        bg-[#f92922]    
                                    `}
                                    style={{width: calculateWidthForRating(5) + "%"}}
                                />
                            </div>
                            <h2>{calculateWidthForRating(5)}%</h2>
                        </div>



                        {/* 4 star ratings */}
                        <div
                            className={`
                                flex items-center gap-2 mb-3
                            `}
                        >
                            <h2>4</h2>
                            <FaStar size={20} className="text-[#f5c518]"/>
                            <div
                                className={`
                                    flex-1 min-w-0 h-2 
                                    rounded-full
                                    bg-[#504f56b4]
                                `}
                            >
                                <div
                                    className={`
                                        h-full
                                        rounded-full
                                        bg-[#f92922]    
                                    `}
                                    style={{width: calculateWidthForRating(4) + "%"}}
                                />
                            </div>
                            <h2>{calculateWidthForRating(4)}%</h2>
                        </div>

                        {/* 3 star ratings */}
                        <div
                            className={`
                                flex items-center gap-2 mb-3
                            `}
                        >
                            <h2>3</h2>
                            <FaStar size={20} className="text-[#f5c518]"/>
                            <div
                                className={`
                                    flex-1 min-w-0 h-2 
                                    rounded-full
                                    bg-[#504f56b4]
                                `}
                            >
                                <div
                                    className={`
                                        h-full
                                        rounded-full
                                        bg-[#f92922]    
                                    `}
                                    style={{width: calculateWidthForRating(3) + "%"}}
                                />
                            </div>
                            <h2>{calculateWidthForRating(3)}%</h2>
                        </div>


                        {/* 2 star ratings */}
                        <div
                            className={`
                                flex items-center gap-2 mb-3
                            `}
                        >
                            <h2>2</h2>
                            <FaStar size={20} className="text-[#f5c518]"/>
                            <div
                                className={`
                                    flex-1 min-w-0 h-2 
                                    rounded-full
                                    bg-[#504f56b4]
                                `}
                            >
                                <div
                                    className={`
                                        h-full
                                        rounded-full
                                        bg-[#f92922]    
                                    `}
                                    style={{width: calculateWidthForRating(2) + "%"}}
                                />
                            </div>
                            <h2>{calculateWidthForRating(2)}%</h2>
                        </div>


                        {/* 1 star ratings */}
                        <div
                            className={`
                                flex items-center gap-2 mb-3
                            `}
                        >
                            <h2>1</h2>
                            <FaStar size={20} className="text-[#f5c518]"/>
                            <div
                                className={`
                                    flex-1 min-w-0 h-2 
                                    rounded-full
                                    bg-[#504f56b4]
                                `}
                            >
                                <div
                                    className={`
                                        h-full
                                        rounded-full
                                        bg-[#f92922]    
                                    `}
                                    style={{width: calculateWidthForRating(1) + "%"}}
                                />
                            </div>
                            <h2>{calculateWidthForRating(1)}%</h2>
                        </div>
                    </div>

                    {/* top rated movies */}
                    <div
                        className={`
                            rounded-md
                            flex flex-col flex-1
                            bg-[#15191f]
                            px-4 py-3
                            min-h-65
                        `}  
                    >
                        {/* label */}
                        <h2 className="font-bold text-white mb-6">Top Rated Movies</h2>

                        {/* top rated movies list */}
                        <div
                            className={`
                                flex gap-3
                                overflow-x-auto
                                minimal-scrollbar
                                h-full
                            `}
                        >
                            {
                                userStats?.topRatedReviews && userStats.topRatedReviews.length > 0 ?
                                    userStats.topRatedReviews.map(review => {
                                        return (
                                            // top rated movie container
                                            <div
                                                key={review.movieId}
                                                className={`
                                                    flex flex-col items-center gap-2
                                                    py-2
                                                    rounded-md
                                                    bg-[#2d2c30]
                                                    w-30
                                                    mb-3
                                                `}
                                            >
                                                {/* movie poster */}
                                                <div
                                                    className={`
                                                        w-[90%] h-[80%]
                                                        shrink-0
                                                        rounded-md
                                                        overflow-hidden
                                                    `}
                                                >
                                                    <img src={tmdbImg(review.movieData?.backdropPath)} alt="movie poster" className="w-full h-full object-cover"/>
                                                </div>
                                                
                                                {/* rating */}
                                                <div
                                                    className={`
                                                        flex gap-0.5 items-center w-[85%]
                                                    `}
                                                >
                                                    <StarsBuilder count={review.rating}/>
                                                </div>

                                                {/* date */}
                                                <div
                                                    className={`
                                                        flex gap-0.5 items-center w-[85%]
                                                    `}
                                                >
                                                    <h2 className="text-[10px]">{handleDate(review.createdAt)}</h2>
                                                </div>

                                            </div>
                                        )
                                    })
                                :

                                    <div
                                        className={`
                                            flex flex-1
                                            justify-center items-center
                                            text-white
                                            mb-6
                                        `}
                                    >
                                        <h2 className="font-bold">No recent activity</h2>
                                    </div>
                            }
                        </div>
                    </div>
                </div>
                
                {/* recent activity */}
                <div
                    className={`
                        w-full
                        px-6
                        lg:mb-6 mb-20
                    `}
                >
                    {/* recent activity container */}
                    <div
                        className={`
                            rounded-md
                            flex flex-col flex-1
                            bg-[#15191f]
                            px-4 py-3
                            min-h-65
                        `}
                    >
                        {/* label */}
                        <h2 className="font-bold text-white mb-6">Recent Activity</h2>

                        {/* recent activity list */}
                        <div
                            className={`
                                flex flex-1 gap-3
                                overflow-x-auto
                                minimal-scrollbar
                                h-full
                            `}
                        >
                            {
                                userStats?.recentReviews && userStats?.recentReviews.length > 0 ?
                                    userStats?.recentReviews.map(review => {
                                        return (
                                            // review container
                                            <div
                                                key={review.movieId}
                                                className={`
                                                    flex flex-col items-center shrink-0 gap-2
                                                    py-2
                                                    rounded-md
                                                    bg-[#2d2c30]
                                                    w-30
                                                    mb-3
                                                `}
                                            >
                                                {/* review image */}
                                                <div
                                                    className={`
                                                        w-[90%] h-[80%]
                                                        rounded-md
                                                        overflow-hidden
                                                    `}
                                                >
                                                    <img 
                                                        src={tmdbImg(review.movieData?.backdropPath)} 
                                                        alt="movie poster" 
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                
                                                {/* rating */}
                                                <div
                                                    className={`
                                                        flex gap-0.5 items-center w-[85%]
                                                    `}
                                                >
                                                    <StarsBuilder count={review.rating}/>
                                                </div>

                                                {/* date */}
                                                <div
                                                    className={`
                                                        flex gap-0.5 items-center w-[85%]
                                                    `}
                                                >
                                                    <h2 className="text-[10px]">{handleDate(review.createdAt)}</h2>
                                                </div>

                                            </div>
                                        )
                                    })
                                :

                                    <div
                                        className={`
                                            flex flex-1
                                            justify-center items-center
                                            text-white
                                            mb-6
                                        `}
                                    >
                                        <h2 className="font-bold">No top rated movies</h2>
                                    </div>
                            }
                        </div>

                    </div>
                </div>
            </div>
        </>
    )
}
