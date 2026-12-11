import { FaStar } from "react-icons/fa";


export default function StarsBuilder({count} : {count: number}) {

    const stars = [];

    for(let i = 0; i < count; i++) {
        stars.push(<FaStar key={i} size={12} />);
    }

    return stars;
}