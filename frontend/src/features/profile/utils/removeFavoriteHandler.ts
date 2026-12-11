export interface PersonDataType {
    id : number;
    name : string;
    profilePath : string;
    knownForDepartment : string;
}

export interface MovieDataType {
    id : number;
    title : string;
    backdropPath : string;
}

// remove favorite (genre, actor, director, movie) from the user's profile
export default async function removeFavoriteHandler(type : string, data : string | PersonDataType | MovieDataType, setNotification : Function) {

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
            method: "DELETE"
        });

        if (response.ok) {
            setNotification({on: true, type: "success", message: `Favorite ${type.substring(0, type.length - 1)} removed successfully!`});
            return true;
        } else {
            // notify for error, failed to remove
            const errmsg = await response.json().catch(() => ({}));
            setNotification({on: true, type: "error", message: errmsg.message || `Failed to remove favorite ${type.substring(0, type.length - 1)}!`});
            return false;
        }
    } catch (err) {
        setNotification({on: true, type: "error", message: "Something went wrong in the backend server!"});
        return false;
    }
}