// update profile simple data (firstName, lastName, bio) in the user's profile
export default async function updateProfileSimpleData(route : string, data : string, setEditButtonClicked : Function, setNotification : Function) {
    
    if ((route === "firstName" || route === "lastName") && data.match(/^[a-zA-Z0-9_]{4,20}$/) === null) {
        // notify for error, invalid length or invalid characters
        setNotification({on: true, type: "error", message: "First name and last name should be between 4 to 20 alphanumeric characters."});
        setEditButtonClicked({active: false, type: ""});
        return false;
    } 
    // bio should be less than 100 characters
    else if (route === "bio" && data.length > 100) {
        // notify for error, invalid length
        setNotification({on: true, type: "error", message: "Bio should be at most 100 characters."});
        setEditButtonClicked({active: false, type: ""});
        return false;
    }
    
    let result = true;
    try {

        const form = new FormData();
        form.append(route, data);

        const response = await fetch("/api/profile/basic-data/" + route, {
            method: "PUT",
            body: form
        });

        if (response.ok) {
            // update profile state && notify for success
            setNotification({on: true, type: "success", message: "Profile updated successfully!"});
        } else {
            // notify for error, failed to update
            const errmsg = await response.json().catch(() => ({}));
            setNotification({on: true, type: "error", message: errmsg.message || "Failed to update profile!"});
            result = false;
        }

    } catch (err) { 
        setNotification({on: true, type: "error", message: "Something went wrong in the backend server!"});
        result = false;
    }

    setEditButtonClicked({active: false, type: ""});
    return result;
}