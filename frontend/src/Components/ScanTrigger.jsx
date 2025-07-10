import { useState } from "react";
import axios from "axios";

const ScanTrigger = () => {
    const [assetId, setAssetId] = useState("");
    const [message, setMessage] = useState("");

    const handleScan = () => {
        if (!assetId) {
            setMessage("Please enter a valid Asset ID.");
            return;
        }

        axios.post(`http://localhost:8000/scan/${assetId}`)
            .then(res => setMessage(res.data.message))
            .catch(err => {
                console.error(err);
                setMessage("Error triggering scan.");
            });
    };

    return (
        <div className="p-4 max-w-md mx-auto bg-gray-800 rounded-xl shadow-md space-y-4">
            <h2 className="text-white text-xl font-bold">Trigger Scan</h2>
            
            <input
                type="text"
                value={assetId}
                onChange={(e) => setAssetId(e.target.value)}
                placeholder="Enter Asset ID"
                className="w-full p-2 rounded bg-gray-700 text-white border border-gray-600"
            />

            <button
                onClick={handleScan}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded w-full"
            >
                Trigger Scan
            </button>

            {message && (
                <p className="text-green-400 mt-2">{message}</p>
            )}
        </div>
    );
};

export default ScanTrigger;
