// Profile data returned from the profile backend server
export interface ProfileDataType {
    username: string | null;
    firstName: string | null;
    lastName: string | null;
    bio: string | null;
    profilePictureUrl: string | null;
}

// this represents the data representing a page of profiles
export interface Page {
    content: ProfileDataType[];
    pageable: {
        pageNumber: number;
    };
    totalPages: number;
}

// search profiles and update the search result state
export default async function searchProfiles(params : URLSearchParams, setSearchResult : Function, setNotification : Function, signal: AbortSignal) {

    try {
        const response = await fetch("/api/profile/search?" + params.toString(), {
            signal: signal
        });
        
        if (response.ok) {
            const dataJson : Page = await response.json();
            // set the search result state to the data returned from the backend server
            setSearchResult(dataJson)
        } else {
            // notify for failure
            const errmsg = await response.json().catch(() => ({}));
            setNotification({on: true, type: "error", message: errmsg.message || "Failed to search profiles!"})
        }
    } catch (err) {
        // notify for failure
        if ((err as Error).name === "AbortError") return;
        setNotification({on: true, type: "error", message: "Something went wrong in the backend server!"})
    }
}