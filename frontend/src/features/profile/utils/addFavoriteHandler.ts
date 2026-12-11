import type { MovieDataType, PersonDataType } from "./removeFavoriteHandler";

// add favorite (genre, actor, director, movie) to the user's profile
export default async function addFavoriteHandler(type : string, data : string | PersonDataType | MovieDataType, stateHandler : Function, setNotification : Function) {

    let route = "";
    if (type === "genres") route = "favorite-genres/";
    else if (type === "actors") route = "favorite-actors/";
    else if (type === "directors") route = "favorite-directors/";
    else if (type === "movies") route = "favorite-movies/";

    if (type === "genres") {
        route += data as string;
    } else {
        route += (data as PersonDataType | MovieDataType).id;
    }

    try {
        const response = await fetch("/api/profile/" + route, {
            method: "POST",
        });

        if (response.ok) {
            // notify for success & add the favorite to the state
            if (type === "genres") {
                stateHandler((prev : any) => prev.some((item : string) => item === data) ? prev : [...prev, data]);

            } else {
                stateHandler((prev : any) => prev.some((item : PersonDataType | MovieDataType) => item.id === (data as PersonDataType | MovieDataType).id) ? prev : [...prev, data]);
            }
            setNotification({on: true, type: "success", message: `Favorite ${type.substring(0, type.length - 1)} added successfully!`});
            return true;
        } else {
            // notify for error, failed to add
            const errmsg = await response.json().catch(() => ({}));
            setNotification({on: true, type: "error", message: errmsg.message || `Failed to add favorite ${type.substring(0, type.length - 1)}!`});
            return false;
        }
    } catch (err) {
        // notify for error, something went wrong in the backend server
        setNotification({on: true, type: "error", message: "Something went wrong in the backend server!"});
        return false;
    }
}