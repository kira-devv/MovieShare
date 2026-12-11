import Profile from "./Profile";
import { useParams } from "react-router";

export default function ProfileWithKey({userUsername, setNotification, ws} : {userUsername : string, setNotification: Function, ws : WebSocket | null}) {

    const username = useParams().username;

    return <Profile key={username} userUsername={userUsername || ""} setNotification={setNotification} ws={ws} />;
}
