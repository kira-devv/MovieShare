// get all favorite (genre, actor, director, movie) from the user's profile
export default async function getFavoriteHandler(dataList : number[], route : string, setNotification : Function, isForStats : boolean = false) {

    try {
        const response = await fetch(`/api/profile/${route}/${isForStats ? "stats" : "all"}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dataList),
        })

        if (response.ok) {
            return await response.json();
        } else {
            setNotification({on: true, type: "error", message: "Failed to get favorite data!"})
        }

    } catch (err) {
        // notify for error
        setNotification({on: true, type: "error", message: "Something went wrong in the backend server!"})
    }
    return [];
}