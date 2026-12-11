import { MdOutlineFileUpload } from "react-icons/md";
import { GoPencil, GoPerson } from "react-icons/go";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { type PersonDataType, type MovieDataType } from "../utils/removeFavoriteHandler";
import removeFavoriteHandler from "../utils/removeFavoriteHandler";
import { RxCross2 } from "react-icons/rx";
import Edit from "./Edit";
import ShowMore from "./ShowMore";
import handlePictureUpload from "../utils/handlePictureUpload";
import updateProfileSimpleData from "../utils/updateProfileSimpleData";
import type { UserProfileType } from "./Profile";
import getFavoriteHandler from "../utils/getFavoriteHandler";
import { useNavigate } from "react-router";
import { FaLock, FaLockOpen } from "react-icons/fa";
import { MdPassword } from "react-icons/md";
import ChangePasswordPopup from "./ChangePasswordPopup";

export default function ProfileSettings({setGlobalUserDataChanged, setNotification, isOauth} : {setGlobalUserDataChanged : Function, setNotification : Function, isOauth: boolean}) {

    const [genres, setGenres] = useState<string[]>([]);
    const [actors, setActors] = useState<PersonDataType[]>([]);
    const [directors, setDirectors] = useState<PersonDataType[]>([]);
    const [movies, setMovies] = useState<MovieDataType[]>([]);
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [bio, setBio] = useState("");
    const [profilePicture, setProfilePicture] = useState("");
    const [backgroundPicture, setBackgroundPicture] = useState("");
    const [userData, setUserData] = useState<UserProfileType | null>(null);
    const [is2fa, setIs2fa] = useState<boolean | null>(null);
    const [edit, setEdit] = useState(false);
    const [showMore, setShowMore] = useState(false);
    const editType = useRef("");
    const showMoreType = useRef("");
    const [editButtonClicked, setEditButtonClicked] = useState({active: false, type: ""});
    const [userDataChanged, setUserDataChanged] = useState(false);
    const [userPictureChanged, setUserPictureChanged] = useState(false);
    const [profilePicturePreview, setProfilePicturePreview] = useState<string | null>(null);
    const [backgroundPicturePreview, setBackgroundPicturePreview] = useState<string | null>(null);
    const [profilePictureNextUpload, setProfilePictureNextUpload] = useState<File | null>(null);
    const [backgroundPictureNextUpload, setBackgroundPictureNextUpload] = useState<File | null>(null);
    const uploadProfilePictureInProgress = useRef(false);
    const uploadBackgroundPictureInProgress = useRef(false);
    const [changePasswordPopup, setChangePasswordPopup] = useState(false);
    const [fetchDataAgain, setFetchDataAgain] = useState<boolean>(false);
    const navigate = useNavigate();
    const [fetchSimpleData, setFetchSimpleData] = useState<boolean>(false);
    const [isFirstMount, setIsFirstMount] = useState(true);
    const toggle2faInProgress = useRef(false);

    // check if 2fa enabled on component mount
    useEffect(() => {
        async function check2fa() {

            try {
                const response = await fetch("/api/auth/2fa");
                if (response.ok) {
                    const data = await response.json();
                    setIs2fa(data.enabled);
                } else {
                    setNotification({on: true, type: "error", message: "Failed to check 2FA status!"});
                    setIs2fa(null);
                }
            } catch(err) {
                setNotification({on: true, type: "error", message: "Failed to check 2FA status!"});
                setIs2fa(null);
            }
        }

        check2fa();

    }, []);

    // toggle 2fa button handler
    async function handle2faToggle() {
    
        if (is2fa === null || toggle2faInProgress.current) return;
        toggle2faInProgress.current = true;
        try {
            
            const response = await fetch("/api/auth/2fa/toggle", { method: "POST", body: JSON.stringify({toggle: !is2fa}), headers: {"Content-Type": "application/json"} });
            if (response.ok) {
                const data = await response.json();
                setIs2fa(data.enabled);
            } else {
                setNotification({on: true, type: "error", message: "Failed to toggle 2FA status!"});
            }

        } catch(err) {
            setNotification({on: true, type: "error", message: "Failed to toggle 2FA status!"});
        }  
        
        toggle2faInProgress.current = false;
    }

    // remove the image preview url when the component is unmounted
    useEffect(() => {
        if (!profilePicturePreview) return;
        return () => URL.revokeObjectURL(profilePicturePreview);
    }, [profilePicturePreview]);

    useEffect(() => {
        if (!backgroundPicturePreview) return;
        return () => URL.revokeObjectURL(backgroundPicturePreview);
    }, [backgroundPicturePreview]);

    // show profile picture preview handler
    function handleProfilePicturePreview(e : ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (file) {
            const tmpUrlPreview = URL.createObjectURL(file);
            setProfilePicturePreview(tmpUrlPreview);
            setProfilePictureNextUpload(file);
        }
        e.target.value = "";
    }

    // show background picture preview handler
    function handleBackgroundPicturePreview(e : ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (file) {
            const tmpUrlPreview = URL.createObjectURL(file);
            setBackgroundPicturePreview(tmpUrlPreview);
            setBackgroundPictureNextUpload(file);
        }
        e.target.value = "";
    }

    // remove picture preview handler when cancel button is clicked
    function removePicturePreview(setPicturePreview : Function, setPictureNextUpload : Function, picturePreview : string) {
        
        URL.revokeObjectURL(picturePreview);
        setPicturePreview(null);
        setPictureNextUpload(null);

    }

    // update profile picture and background picture state when the user uploads a new picture
    useEffect(() => {

        if (isFirstMount) return;
        async function updatePictureState() {
            
            try {
                const response = await fetch("/api/profile/me")
                if (response.ok) {
                    const dataJson : UserProfileType = await response.json();
                    setProfilePicture(dataJson.profilePictureUrl || "");
                    setBackgroundPicture(dataJson.backgroundPictureUrl || "");
                }
            } catch(err) {

            }
        }

        updatePictureState();
    }, [userPictureChanged]);

    // upload picture handler
    async function uploadPicture(file : File | null, route : string, setNextUpload : Function, setPicturePreview : Function) {
        if (!file) return;
        if (route === "profile-picture" && uploadProfilePictureInProgress.current) return;
        if (route === "background-picture" && uploadBackgroundPictureInProgress.current) return;

        if (route === "profile-picture") uploadProfilePictureInProgress.current = true;
        if (route === "background-picture") uploadBackgroundPictureInProgress.current = true;
        await handlePictureUpload(file, route, setUserPictureChanged, setNotification, setGlobalUserDataChanged);
        setNextUpload(null);
        setPicturePreview(null);
        if (route === "profile-picture") uploadProfilePictureInProgress.current = false;
        if (route === "background-picture") uploadBackgroundPictureInProgress.current = false;
    }

    // reload name and bio from backend server when updating fails
    useEffect(() => {

        if (isFirstMount) return;
        async function getUserData() {
    
            try {

                // fetch user profile data from profilebackend server
                const userProfileResponse = await fetch("/api/profile/me");
        
                if (userProfileResponse.ok) {

                    const dataJson : UserProfileType = await userProfileResponse.json();
    
                    setFirstName(dataJson.firstName || "");
                    setLastName(dataJson.lastName || "");
                    setBio(dataJson.bio || "");

                } else {
                    // notify for failure
                    setNotification({on: true, type: "error", message: "Failed to fetch user profile data!"})
                }
    
            } catch (err) {
                setNotification({on: true, type: "error", message: "Something went wrong in the backend server!"})
            }
        }
    
        getUserData();

    }, [fetchSimpleData])

    // get user profile data from profile backend server
    useEffect(() => {
            
        async function getUserData() {
    
            try {

                // fetch user profile data from profilebackend server
                const userProfileResponse = await fetch("/api/profile/me");
        
                if (userProfileResponse.ok) {

                    const dataJson : UserProfileType = await userProfileResponse.json();
    
                    setGenres(dataJson.favoriteGenres || []);
                    setFirstName(dataJson.firstName || "");
                    setLastName(dataJson.lastName || "");
                    setBio(dataJson.bio || "");
                    setProfilePicture(dataJson.profilePictureUrl || "");
                    setBackgroundPicture(dataJson.backgroundPictureUrl || "");
                    setUserData(dataJson);

                } else {
                    // notify for failure
                    setNotification({on: true, type: "error", message: "Failed to fetch user profile data!"})
                }
    
            } catch (err) {
                setNotification({on: true, type: "error", message: "Something went wrong in the backend server!"})
            } finally {
                setIsFirstMount(false);
            }
        }
    
        getUserData();
    
    }, [fetchDataAgain]);

    // get favorite actors
    useEffect(() => {
        if (userData === null) return;
        async function getFavoriteActors() {
            try {
                const favoriteActorsList = await getFavoriteHandler((userData?.favoriteActors as number[]), "favorite-actors", setNotification)
                setActors(favoriteActorsList as PersonDataType[]);
            } catch(err) {
                setNotification({on: true, type: "error", message: "Failed to get favorite actors!"})
            }
        }

        getFavoriteActors();
    }, [userData])

    // get favorite movies
    useEffect(() => {
        if (userData === null) return;

        async function getFavoriteMovies() {
            try {
                const favoriteMoviesList = await getFavoriteHandler((userData?.favoriteMovies as number[]), "favorite-movies", setNotification)
                setMovies(favoriteMoviesList as MovieDataType[]);
            } catch(err) {
                setNotification({on: true, type: "error", message: "Failed to get favorite movies!"})
            }
        }

        getFavoriteMovies();
    }, [userData])

    // get favorite directors
    useEffect(() => {
        if (userData === null) return;
        async function getFavoriteDirectors() {
            try {
                const favoriteDirectorsList = await getFavoriteHandler((userData?.favoriteDirectors as number[]), "favorite-directors", setNotification)
                setDirectors(favoriteDirectorsList as PersonDataType[]);
            } catch(err) {
                setNotification({on: true, type: "error", message: "Failed to get favorite directors!"})
            }
        }

        getFavoriteDirectors();
    }, [userData])

    // edit pop-up tab handler
    function handleEdit(type : string) {
        editType.current = type;
        setEdit(true);
    }

    // show more pop-up tab handler
    function handleShowMore(type : string) {
        showMoreType.current = type;
        setShowMore(true);
    }

    // update profile simple data (firstName, lastName, bio) handler
    async function handleUpdateProfileSimpleData(route : string, data : string) {

        setEditButtonClicked({active: true, type: route});

        // update the profile simple data (firstName, lastName, bio) in the profile backend server
        const success = await updateProfileSimpleData(route, data, setEditButtonClicked, setNotification);

        setEditButtonClicked({active: false, type: ""});

        if (success) {
            if (route === "firstName") {
                setFirstName(data);
            } else if (route === "lastName") {
                setLastName(data);
            } else if (route === "bio") {
                setBio(data);
            }
        } else {
            setFetchSimpleData(prev => !prev);
        }
    }

    // remove favorite item handler and update the state
    async function removeFavorite(type : string, data : string | PersonDataType | MovieDataType) {
        
        const success = await removeFavoriteHandler(type, data, setNotification);
        
        if (success) {
            if (type === "genres") {
                setGenres(prev => prev.filter(g => g !== data));
            } else if (type === "actors") {
                setActors(prev => prev.filter(a => a.id !== (data as PersonDataType).id))
            } else if (type === "directors") {
                setDirectors(prev => prev.filter(d => d.id !== (data as PersonDataType).id))
            } else if (type === "movies") {
                setMovies(prev => prev.filter(m => m.id !== (data as MovieDataType).id))
            }
            setFetchDataAgain(prev => !prev);
        }

        return success;
    }

    return (
        <>
            {/* Profile settings container */}
            <div
                className={`
                    h-dvh
                    w-dvw
                    text-[#aaa8b4]
                    bg-[#080b10]
                    px-5 py-5
                    overflow-y-auto
                    minimal-scrollbar
                `}
            >
                {/* change password pop-up */}
                {
                    changePasswordPopup &&
                    <ChangePasswordPopup
                        closePopupHandler={setChangePasswordPopup}
                        setNotification={setNotification}
                    />
                }

                {/* edit pop-up */}
                {
                    edit && 
                    <Edit
                        type={editType.current}
                        closeEditTabHandler={setEdit}
                        // modifies the added favorite (genre, actor, director, movie) 
                        stateHandler={
                            editType.current === "genres" ? setGenres
                            : editType.current === "actors" ? setActors
                            : editType.current === "directors" ? setDirectors
                            : setMovies
                        }
                        // this for preventing showing already 
                        // added favorite (genre, actor, director, movie) in the edit component
                        state={
                            editType.current === "genres" ? genres
                            : editType.current === "actors" ? actors
                            : editType.current === "directors" ? directors
                            : movies
                        }
                        setNotification={setNotification}
                    />
                }

                {/* show more pop-up tab */}
                {
                    showMore && 
                    <ShowMore 
                        type={showMoreType.current} 
                        closeShowMoreTabHandler={setShowMore} 
                        removeHandler={removeFavorite}
                        setNotification={setNotification}
                        setFetchDataAgain={setFetchDataAgain}
                        fetchDataAgain={fetchDataAgain}
                    />
                }

                {/* page label, Header */}
                <header
                    className={` 
                        px-6 py-4
                        mb-2.5
                    `}
                >
                    <h1 className={`
                        text-white md:text-4xl text-2xl font-bold
                        mb-2.5
                    `}>Profile Settings</h1>
                    <p
                        className={`
                            text-[12px]
                        `}
                    >
                        Manage your profile information that will be displayed on your public profile.
                    </p>
                </header>
                
                {/* settings */}

                {/* profile picture settings container */}
                <div
                    className={`
                        w-full
                        relative
                        bg-[#101418]
                        rounded-lg
                        px-6 py-6
                        overflow-hidden
                        md:mb-6 mb-3
                    `}
                >
                    {/* profile picture lable */}
                    <h2
                        className={`
                            text-white text-sm font-bold
                            relative
                            mb-3.5
                            z-10
                        `}
                    >
                        Profile Picture
                    </h2>

                    {/* profile pic and upload button */}
                    <div
                        className={`
                            flex md:gap-6 gap-3 items-center
                            relative
                            z-10
                        `}
                    >
                        {/* profile pic container*/}
                        <div
                            className={`
                                md:w-20 md:h-20 w-15 h-15
                                overflow-hidden
                                rounded-full
                                shrink-0
                            `}
                        >
                            {/* show preview profile picture if available, otherwise show profile or default */}
                            {
                                profilePicturePreview !== null ?
                                    <img src={profilePicturePreview} alt="profile picture" className="w-full h-full object-cover"/>
                                    :
                                    <img src={profilePicture ? "/api/profile/resources/" + profilePicture : "/profile-pic.webp"} alt="profile picture" className="w-full h-full object-cover"/>
                                
                            }
                        </div>

                        {/* profile picture upload button */}
                        <div>
                            {/* label element that triggers the file input */}
                            {
                                profilePicturePreview !== null ?
                                    <>
                                        <button
                                            className="bg-[#06a556] text-[16px] md:px-2 py-1 px-1 rounded-md mr-2 text-white text-sm transition duration-300 hover:scale-90 hover:opacity-80"
                                            onClick={() => uploadPicture(profilePictureNextUpload, "profile-picture", setProfilePictureNextUpload, setProfilePicturePreview)}
                                        >
                                            Update
                                        </button>
                                        <button
                                            className="bg-[#a30606] text-[16px] md:px-2 py-1 px-1 rounded-md text-white text-sm transition duration-300 hover:scale-90 hover:opacity-80"
                                            onClick={() => removePicturePreview(setProfilePicturePreview, setProfilePictureNextUpload, profilePicturePreview)}
                                        >
                                            Cancel
                                        </button>
                                    </>
                                :
                                    <>
                                        <label
                                            // the htmlFor binds the label to the file input with id "profile-pic-upload"
                                            // when the user clicks the label, it triggers the file input click event
                                            htmlFor="profile-pic-upload"
                                            className={`
                                                flex items-center gap-1
                                                md:py-2 md:px-4 py-2 px-3
                                                border border-[#504f56]
                                                hover:bg-[#504f56]
                                                transition duration-300 ease-in-out
                                                rounded-md
                                                text-white text-sm
                                                mb-1
                                                cursor-pointer
                                            `}
                                        >
                                            <MdOutlineFileUpload />
                                            <p className="select-none text-[12px]">
                                                Change photo
                                            </p>
                                        </label>
                                        {/* file input hidden for custom styling */}
                                        <input 
                                            id="profile-pic-upload"
                                            type="file"
                                            accept="image/png, image/jpeg, image/gif"
                                            className="hidden"
                                            onChange={(e) => handleProfilePicturePreview(e)}
                                        />
                                    
                                    </>
                            }
                        </div>
                    </div>

                    {/* background picture container */}
                    <div
                        className={`
                            absolute
                            w-full h-full
                            top-0 left-0
                            z-0
                        `}
                    >
                        {/* background picture displayed image, default image if no background picture is available */}
                        {
                            backgroundPicturePreview !== null ?
                            <img src={backgroundPicturePreview} alt="background picture" className="w-full h-full object-cover"/>
                            :
                            <img src={backgroundPicture ? "/api/profile/resources/" + backgroundPicture : "/background.webp"} alt="background picture" className="w-full h-full object-cover"/> 
                        }
                        {/* dark overlay */}
                        <div className="absolute inset-0 bg-black/40" />
                    </div>

                    {/* upload background picture button */}
                    <div
                        className={`
                            absolute z-10
                            md:bottom-2 right-2 top-4
                        `}
                    >
                        {/* label element that triggers the file input */}
                        {
                            backgroundPicturePreview !== null ?
                            <div
                                className={`
                                    flex justify-center items-center gap-2
                                `}
                            >
                                <button
                                    className="bg-[#06a556] text-[16px] md:px-2 py-1 px-1 rounded-md text-white text-sm transition duration-300 hover:scale-90 hover:opacity-80"
                                    onClick={() => uploadPicture(backgroundPictureNextUpload, "background-picture", setBackgroundPictureNextUpload, setBackgroundPicturePreview)}
                                >
                                    Update
                                </button>
                                <button
                                    className="bg-[#a30606] text-[16px] md:px-2 py-1 px-1 rounded-md text-white text-sm transition duration-300 hover:scale-90 hover:opacity-80"
                                    onClick={() => removePicturePreview(setBackgroundPicturePreview, setBackgroundPictureNextUpload, backgroundPicturePreview)}
                                >
                                    Cancel
                                </button>
                            </div>
                            :
                            <>
                                <label
                                    // the htmlFor binds the label to the file input with id "background-pic-upload"
                                    // when the user clicks the label, it triggers the file input click event
                                    htmlFor="background-pic-upload"
                                    className={`
                                        flex items-center gap-1
                                        md:py-2 md:px-4 py-2 px-3
                                        border border-[#504f56]
                                        hover:bg-[#504f56]
                                        transition duration-300 ease-in-out
                                        rounded-md
                                        text-white text-sm
                                        mb-1
                                    `}
                                >
                                    <MdOutlineFileUpload />
                                    <p className="select-none text-[10px] md:text-[12px]">
                                        Change background
                                    </p>
                                </label>
                                {/* file input hidden for custom styling */}
                                <input 
                                    id="background-pic-upload"
                                    type="file"
                                    accept="image/png, image/jpeg, image/gif"
                                    className="hidden"
                                    onChange={(e) => handleBackgroundPicturePreview(e)}
                                />
                            </>
                        }
                    </div>
                </div>

                {/* first name settings container */}
                <div
                    className={`
                        w-full
                        relative
                        bg-[#101418]
                        rounded-lg
                        md:px-6 md:py-6 px-3 py-3
                        overflow-hidden
                        md:mb-6 mb-3
                    `}
                >
                    {/* first name header label */}
                    <div
                        className={`
                            flex items-center justify-between mb-2 md:mb-0
                        `}
                    >
                        <h2
                            className={`
                                text-white md:text-sm text-[12px] font-bold
                                relative
                                mb-3.5
                                z-10
                            `}
                        >
                            First Name
                        </h2>
                        
                        {/* Save button */}
                        <button
                            // disable the Save button if the user is currently editing the first name
                            disabled={
                                editButtonClicked.active &&
                                editButtonClicked.type === "firstName"
                            }
                            className={`
                                flex gap-2 items-center
                                cursor-pointer
                                border border-[#504f56]
                                transition duration-300 ease-in-out
                                hover:bg-[#504f56]
                                py-1.5 md:px-6 px-3
                                rounded-md
                                text-white text-sm
                            `}
                            onClick={() => handleUpdateProfileSimpleData("firstName", firstName)}
                        >
                            <GoPencil />
                            <p className="select-none">Save</p>
                        </button>
                    </div>

                    {/* firstName input value */}
                    <input 
                        type="text" 
                        value={firstName}
                        placeholder="Enter your first name"
                        maxLength={20}
                        className={`
                            outline-none
                            border-[#504f56] border
                            rounded-md
                            p-1
                            w-full md:w-fit
                        `}
                        onChange={(e) => setFirstName(e.target.value)}
                    />
                </div>

                {/* last name settings container */}
                <div
                    className={`
                        w-full
                        relative
                        bg-[#101418]
                        rounded-lg
                        md:px-6 md:py-6 px-3 py-3
                        overflow-hidden
                        md:mb-6 mb-3
                    `}
                >
                    {/* last name header label */}
                    <div
                        className={`
                            flex items-center justify-between mb-2 md:mb-0
                        `}
                    >
                        <h2
                            className={`
                                text-white md:text-sm text-[12px] font-bold
                                relative
                                mb-3.5
                                z-10
                            `}
                        >
                            Last Name
                        </h2>
                        
                        {/* Save button */}
                        <button
                            // disable the save button if the user is currently editing the last name
                            disabled={
                                editButtonClicked.active &&
                                editButtonClicked.type === "lastName"
                            }
                            className={`
                                flex gap-2 items-center
                                cursor-pointer
                                border border-[#504f56]
                                transition duration-300 ease-in-out
                                hover:bg-[#504f56]
                                py-1.5 md:px-6 px-3
                                rounded-md
                                text-white text-sm
                            `}
                            onClick={() => handleUpdateProfileSimpleData("lastName", lastName)}
                        >
                            <GoPencil />
                            <p className="select-none">Save</p>
                        </button>
                    </div>

                    {/* last name input value */}
                    <input 
                        type="text" 
                        value={lastName}
                        placeholder="Enter your last name"
                        maxLength={20}
                        className={`
                            outline-none
                            border-[#504f56] border
                            rounded-md
                            p-1
                            w-full md:w-fit
                        `}
                        onChange={(e) => setLastName(e.target.value)}
                    />
                </div>

                {/* bio settings container */}
                <div
                    className={`
                        w-full
                        relative
                        bg-[#101418]
                        rounded-lg
                        md:px-6 md:py-6 px-3 py-3
                        overflow-hidden
                        md:mb-6 mb-3
                    `}
                >
                    {/* bio header label */}
                    <div
                        className={`
                            flex items-center justify-between mb-2 md:mb-0
                        `}
                    >
                        <h2
                            className={`
                                text-white md:text-sm text-[12px] font-bold
                                relative
                                mb-3.5
                                z-10
                            `}
                        >
                            Bio
                        </h2>
                        
                        {/* Save button */}
                        <button
                            // disable the save button if the user is currently editing the bio
                            disabled={
                                editButtonClicked.active &&
                                editButtonClicked.type === "bio"
                            }
                            className={`
                                flex gap-2 items-center
                                cursor-pointer
                                border border-[#504f56]
                                transition duration-300 ease-in-out
                                hover:bg-[#504f56]
                                py-1.5 md:px-6 px-3
                                rounded-md
                                text-white text-sm
                            `}
                            onClick={() => handleUpdateProfileSimpleData("bio", bio)}
                        >
                            <GoPencil />
                            <p className="select-none">Save</p>
                        </button>
                    </div>

                    {/* bio input value */}
                    <textarea 
                        value={bio}
                        placeholder="Enter your bio"
                        maxLength={100}
                        className={`
                            outline-none
                            border-[#504f56] border
                            rounded-md
                            p-1
                            max-h-24 md:w-100 w-fit
                        `}
                        onChange={(e) => setBio(e.target.value)}
                    />
                </div>
                

                {/* favorite Genres settings container */}
                <div
                    className={`
                        w-full
                        relative
                        bg-[#101418]
                        rounded-lg
                        md:px-6 md:py-6 px-3 py-3
                        overflow-hidden
                        md:mb-6 mb-3
                    `}
                >
                    {/* favorite genres header label */}
                    <div
                        className={`
                            flex items-center justify-between mb-2 md:mb-0
                        `}
                    >
                        <h2
                            className={`
                                text-white md:text-sm text-[12px] font-bold
                                relative
                                mb-3.5
                                z-10
                            `}
                        >
                            Favorite Genres
                        </h2>
                        
                        {/* edit button */}
                        <div
                            className={`
                                flex gap-2 items-center
                                cursor-pointer
                                border border-[#504f56]
                                transition duration-300 ease-in-out
                                hover:bg-[#504f56]
                                py-1.5 md:px-6 px-3
                                rounded-md
                                text-white text-sm
                            `}
                            onClick={() => handleEdit("genres")}
                        >
                            <GoPencil />
                            <p className="select-none">Edit</p>
                        </div>
                    </div>

                    {/* genres list container */}
                    <div
                        className={`
                            flex flex-wrap md:gap-3 gap-1
                            w-[80%]
                        `}
                    >
                        {
                            genres.map((genre, i) => {
                                // only show the first 3 genres in the list, 
                                if (i < 3) {
                                    return (
                                        <div
                                            key={genre}
                                            className={`
                                                md:py-1.5 md:px-4 px-2 py-1
                                                rounded-md
                                                bg-[#504f56]
                                                text-white md:text-sm text-[10px]
                                                flex gap-2 items-center
                                            `}
                                        >
                                            <p className="select-none">{genre}</p>
                                            {/* remove favorite genre button */}
                                            <RxCross2 
                                                className="cursor-pointer"
                                                onClick={() => removeFavorite("genres", genre)}
                                            />
                                        </div>
                                    )
                                }
                            })
                        }

                        {
                            // if the user has more than 3 favorite genres, 
                            // show the "Show More" button to view the rest of the genres in a pop-up tab
                            genres.length > 3 &&
                            <div
                                className={`
                                    md:py-1.5 md:px-4 px-2 py-1
                                    rounded-md
                                    bg-[#504f56]
                                    text-white md:text-sm text-[10px]
                                    flex gap-2 items-center
                                    cursor-pointer
                                `}
                                onClick={() => handleShowMore("genres")}
                            >
                                <p className="select-none">Show More</p>
                            </div> 
                        }
                    </div>
                </div>

                {/* favorite actors settings container */}
                <div
                    className={`
                        w-full
                        relative
                        bg-[#101418]
                        rounded-lg
                        md:px-6 md:py-6 px-3 py-3
                        overflow-hidden
                        md:mb-6 mb-3
                    `}
                >
                    {/* favorite actors header label */}
                    <div
                        className={`
                            flex items-center justify-between mb-2 md:mb-0
                        `}
                    >
                        <h2
                            className={`
                                text-white md:text-sm text-[12px] font-bold
                                relative
                                mb-3.5
                                z-10
                            `}
                        >
                            Favorite Actors
                        </h2>
                        
                        {/* edit button */}
                        <div
                            className={`
                                flex gap-2 items-center
                                cursor-pointer
                                border border-[#504f56]
                                transition duration-300 ease-in-out
                                hover:bg-[#504f56]
                                py-1.5 md:px-6 px-3
                                rounded-md
                                text-white text-sm
                            `}
                            onClick={() => handleEdit("actors")}
                        >
                            <GoPencil />
                            <p className="select-none">Edit</p>
                        </div>
                    </div>

                    {/* actors list container */}
                    <div
                        className={`
                            flex flex-wrap md:gap-3 gap-1
                            w-[80%]
                        `}
                    >
                        {
                            actors.map((actor, i) => {
                                // only show the first 3 actors in the list, 
                                if (i < 3) {
                                    return (
                                        <div
                                            key={actor.id}
                                            className={`
                                                md:py-1.5 md:px-4 px-2 py-1
                                                rounded-md
                                                bg-[#504f56]
                                                text-white md:text-sm text-[10px]
                                                flex gap-2 items-center
                                            `}
                                        >
                                            <p className="select-none">{actor.name}</p>
                                            {/* remove favorite actor button */}
                                            <RxCross2 
                                                className="cursor-pointer"
                                                onClick={() => removeFavorite("actors", actor)}    
                                            />
                                        </div>
                                    )
                                }
                            })
                        }

                        {
                            // if the user has more than 3 favorite actors, 
                            // show the "Show More" button to view the rest of the actors in a pop-up tab
                            actors.length > 3 &&
                            <div
                                className={`
                                    md:py-1.5 md:px-4 px-2 py-1
                                    rounded-md
                                    bg-[#504f56]
                                    text-white md:text-sm text-[10px]
                                    flex gap-2 items-center
                                    cursor-pointer
                                `}
                                onClick={() => handleShowMore("actors")}
                            >
                                <p className="select-none">Show More</p>
                            </div> 
                        }
                    </div>
                </div>

                {/* favorite Directors settings container */}
                <div
                    className={`
                        w-full
                        relative
                        bg-[#101418]
                        rounded-lg
                        md:px-6 md:py-6 px-3 py-3
                        overflow-hidden
                        md:mb-6 mb-3
                    `}
                >
                    {/* favorite Directors header label */}
                    <div
                        className={`
                            flex items-center justify-between mb-2 md:mb-0
                        `}
                    >
                        <h2
                            className={`
                                text-white md:text-sm text-[12px] font-bold
                                relative
                                mb-3.5
                                z-10
                            `}
                        >
                            Favorite Directors
                        </h2>
                        
                        {/* edit button */}
                        <div
                            className={`
                                flex gap-2 items-center
                                
                                border border-[#504f56]
                                transition duration-300 ease-in-out
                                hover:bg-[#504f56]
                                py-1.5 md:px-6 px-3
                                rounded-md
                                text-white text-sm
                            `}
                            onClick={() => handleEdit("directors")}
                        >
                            <GoPencil />
                            <p className="select-none">Edit</p>
                        </div>
                    </div>

                    {/* Directors list container */}
                    <div
                        className={`
                            flex flex-wrap md:gap-3 gap-1
                            w-[80%]
                        `}
                    >
                        {
                            directors.map((director, i) => {
                                // only show the first 3 directors in the list, 
                                if (i < 3) {
                                    return (
                                        <div
                                            key={director.id}
                                            className={`
                                                md:py-1.5 md:px-4 px-2 py-1
                                                rounded-md
                                                bg-[#504f56]
                                                text-white md:text-sm text-[10px]
                                                flex gap-2 items-center
                                            `}
                                        >
                                            <p className="select-none">{director.name}</p>
                                            {/* remove favorite director button */}
                                            <RxCross2 
                                                className="cursor-pointer"
                                                onClick={() => removeFavorite("directors", director)}
                                            />
                                        </div>
                                    )
                                }
                            })
                        }

                        {
                            // if the user has more than 3 favorite directors, 
                            // show the "Show More" button to view the rest of the directors in a pop-up tab
                            directors.length > 3 &&
                            <div
                                className={`
                                    md:py-1.5 md:px-4 px-2 py-1
                                    rounded-md
                                    bg-[#504f56]
                                    text-white md:text-sm text-[10px]
                                    flex gap-2 items-center
                                    cursor-pointer
                                `}
                                onClick={() => handleShowMore("directors")}
                            >
                                <p className="select-none">Show More</p>
                            </div> 
                        }

                    </div>
                </div>

                {/* favorite Movies settings */}
                <div
                    className={`
                        w-full
                        relative
                        bg-[#101418]
                        rounded-lg
                        md:px-6 md:py-6 px-3 py-3
                        overflow-hidden
                        md:mb-6 mb-3
                        
                    `}
                >
                    {/* favorite Movies header label */}
                    <div
                        className={`
                            flex items-center justify-between mb-2 md:mb-0
                        `}
                    >
                        <h2
                            className={`
                                text-white md:text-sm text-[12px] font-bold
                                relative
                                mb-3.5
                                z-10
                            `}
                        >
                            Favorite Movies
                        </h2>
                        
                        {/* edit button */}
                        <div
                            className={`
                                flex gap-2 items-center
                                cursor-pointer
                                border border-[#504f56]
                                transition duration-300 ease-in-out
                                hover:bg-[#504f56]
                                py-1.5 md:px-6 px-3
                                rounded-md
                                text-white text-sm
                            `}
                            onClick={() => handleEdit("movies")}
                        >
                            <GoPencil />
                            <p className="select-none">Edit</p>
                        </div>
                    </div>

                    {/* movie list container */}
                    <div
                        className={`
                            flex flex-wrap md:gap-3 gap-1
                            w-[80%]
                        `}
                    >
                        {
                            // only show the first 3 movies in the list,
                            movies.map((movie, i) => {
                                if (i < 3) {
                                    return (
                                        <div
                                            key={movie.id}
                                            className={`
                                                relative
                                                rounded-md
                                                bg-[#504f56]
                                                text-white text-sm
                                                flex gap-2 items-center
                                            `}
                                        >
                                            {/* movie poster container */}
                                            <div
                                                className={`
                                                    md:w-24 md:h-40 w-16 h-20 overflow-hidden
                                                `}
                                            >
                                                {/* movie poster, if not available show a default image */}
                                                <img src={movie.backdropPath !== null ? "https://image.tmdb.org/t/p/w500" + movie.backdropPath : "/No_image_poster.png"} alt="movie poster" className="w-full h-full object-cover"/>
                                            </div>
                                            {/* remove favorite movie button */}
                                            <RxCross2 
                                                className="cursor-pointer absolute -top-1 -right-1 bg-gray-500 rounded-full"
                                                onClick={() => removeFavorite("movies", movie)}
                                            />
                                        </div>
                                    )
                                }
                            })
                        }

                        {
                            // if the user has more than 3 favorite movies, 
                            // show the "Show More" button to view the rest of the movies in a pop-up tab
                            movies.length > 3 &&
                            <div
                                className={`
                                    md:py-1.5 md:px-4 px-2 py-1
                                    rounded-md
                                    bg-[#504f56]
                                    text-white md:text-sm text-[10px]
                                    flex gap-2 items-center
                                    cursor-pointer
                                `}
                                onClick={() => handleShowMore("movies")}
                            >
                                <p className="select-none">Show More</p>
                            </div> 
                        }

                    </div>
                </div>

                {/* change password button */}

                {
                    !isOauth &&
                    <div
                        className={`
                            w-fit
                            flex gap-2 items-center
                            cursor-pointer
                            border border-[#504f56]
                            transition duration-300 ease-in-out
                            hover:bg-[#504f56]
                            py-1.5 md:px-6 px-3
                            rounded-md
                            text-white text-sm
                            md:mb-4 mb-3
                            select-none
                        `}
                        onClick={() => setChangePasswordPopup(true)}
                    >
                        <MdPassword/>
                        <p className="select-none">change password</p>
                    </div>
                }

                {/* 2fa toggle button */}
                {
                    is2fa !== null &&
                    <div
                        className={`
                            w-fit
                            flex gap-2 items-center
                            cursor-pointer
                            transition duration-300 ease-in-out
                            ${is2fa ? "bg-[#06a556]" : "bg-[#a30606]"}
                            hover:opacity-80
                            py-1.5 md:px-6 px-3
                            rounded-md
                            text-white text-sm
                            md:mb-4 mb-3
                            select-none
                        `}
                        onClick={() => handle2faToggle()}
                    >
                        {is2fa ? <FaLock/> : <FaLockOpen/>}
                        <p className="select-none">2FA {is2fa ? "Enabled" : "Disabled"}</p>
                    </div>
                }

                {/* view profile button */}
                <div
                    className={`
                        w-fit
                        flex gap-2 items-center
                        cursor-pointer
                        border border-[#504f56]
                        transition duration-300 ease-in-out
                        hover:bg-[#504f56]
                        py-1.5 md:px-6 px-3
                        rounded-md
                        text-white text-sm
                        mb-20 md:mb-0
                    `}
                    // navigate to the user's profile page when clicked
                    onClick={() => navigate("/profile/me")}
                >
                    <GoPerson />
                    <p className="select-none">View Profile</p>
                </div>
            </div>
        </>
    )
}