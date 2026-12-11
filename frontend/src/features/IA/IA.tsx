import { useState, useEffect } from "react";
import ContentComponent from "./components/ContentComponent";
import InputComponent from "./components/InputComponent";
import {fetchHistory, type ChatMessage }from "./components/fetch_hestory";

function IA() {
    const [FirstTime, setFirstTime] = useState<boolean>(true);
    const [submit, setSubmit] = useState<boolean>(false);
    const [Text, SetText] = useState<string>("");
    const [load, SetLoad] = useState<boolean>(false);

    function sending(message: string)
    {
        SetLoad(true);
        SetText(message);
        setFirstTime(false);
        setSubmit(true);
    }

    useEffect(() =>
    {
        fetchHistory().then((msgs: ChatMessage[]) => {
            if (msgs.length > 0) setFirstTime(false);
        });
    }, []);

    return (
        <div className="minimal-scrollbar bg-[#080b10] w-full h-screen relative flex flex-col overflow-hidden items-center">
            <ContentComponent
                turn_load={SetLoad}
                text={Text}
                submit={submit}
                onProcessed={() => setSubmit(false)}
            />
            <InputComponent load={load} FirstTime={FirstTime} send={sending} />
        </div>
    );
}

export default IA;