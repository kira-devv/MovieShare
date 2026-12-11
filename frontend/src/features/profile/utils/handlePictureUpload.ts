// handle profile and background picture upload for the user's profile
export default async function handlePictureUpload(file : File, route : string, setUserPictureChanged : Function, setNotification : Function, setGlobalUserDataChanged : Function) {

    if (file === undefined) return;

    // validate the file size and type before sending it to the backend server
    const maxSize = 9 * 1024 * 1024; // 9 MB

    if (file.size > maxSize) {
        // notify for error, file too big
        setNotification({on: true, type: "error", message: "File size exceeds the maximum limit of 9 MB!"});
        return;
    }

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/gif"
    ];

    // validate the file type before sending it to the backend server
    if (!allowedTypes.includes(file.type)) {
        // notify for error, invalid file type
        setNotification({on: true, type: "error", message: "Invalid file type! Only JPG, PNG, and GIF files are allowed."});
        return;
    }

    try {
        const formData = new FormData();
        formData.append(route, file);
        // send the file and store it on the profile backend server
        const response = await fetch("/api/profile/" + route, {
            method: "POST",
            body: formData
        });

        if (response.ok) {
            // update profile picture state && notify for success
            setUserPictureChanged((prev : boolean) => !prev);
            if (route === "profile-picture") setGlobalUserDataChanged((prev : boolean) => !prev);
            setNotification({on: true, type: "success", message:(route === "profile-picture" ? "Profile" : "Background") + " picture updated successfully!"});
        } else {
            // notify for error, failed to upload
            const errmsg = await response.json().catch(() => ({}));
            setNotification({on: true, type: "error", message: errmsg.message || "Failed to upload picture!"});
        }

    } catch (err) {
        // notify for error, something went wrong in the backend server
        setNotification({on: true, type: "error", message: "Something went wrong in the backend server!"});
    }
}