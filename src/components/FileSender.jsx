import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";

function FileSender() {

    const [selectedFilePath, setSelectedFilePath] = useState(null);
    const [targetUrl, setTargetUrl] = useState("http://httpbin.org/post");
    const [statusMessage, setStatusMessage] = useState("");
    const [fileName , setFileName] = useState("");

    const handleFileSelect = async () => {
        const selected = await open({
            multiple: false,
        });

        if (selected) {
            setSelectedFilePath(selected);
            const name = selected.split(/(\/|\\)/).pop();
            setFileName(name);
            setStatusMessage(`Selected file: ${name}`);
        }
    }

    const handleSendFile = async () => {
        if (!selectedFilePath || !targetUrl) {
            setStatusMessage("Please select a file and enter a target URL.");
            return;
        }

        setStatusMessage("Sending file...");
        try {
            const response = await invoke("send_file_from_path", {
                url: targetUrl,
                path: selectedFilePath,
            });
            setStatusMessage(response);
        } catch (error) {
            setStatusMessage(`Error sending file: ${error}`);
        }
    }


    return (
        <div className="container">
            <h1>File Sender</h1>
            <p>Select a file and a destination URL to send it as a byte stream</p>

            <div className="row">
                <button onClick={handleFileSelect}>Select File</button>
                {fileName && <span className="file-name">Selected File: {fileName}</span>}
            </div>

            <div className="row">
                <input type="text" value={targetUrl} onChange={e => setTargetUrl(e.target.value)} placeholder="Enter destination URL"/>
            </div>

            <div className="row">
                <button onClick={handleSendFile}>Send File</button>
            </div>

            {statusMessage && <p className="status-message">{statusMessage}</p>}
        </div>
    );

}

export default FileSender;