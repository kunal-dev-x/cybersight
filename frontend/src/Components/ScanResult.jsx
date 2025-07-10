import React, { useEffect, useState } from 'react'
import axios from 'axios';

const ScanResult = () => {
    const [results, setResults] = useState([]);

    useEffect(() => {
        axios.get("http://localhost:8000/result")
            .then(res => setResults(res.data.results))
            .catch(err => console.log(err));
    }, [])

    return (
        <div>
            <h2>Scan Results</h2>
            {results.map((result, idx) => (
                <div key={idx} style={{ border: "1px solid #ddd", margin: "10px", padding: "10px" }}>
                    <h4>{result.domain}</h4>
                    <p>Subdomains ({result.total_subdomains}):</p>
                    <ul>
                        {result.subdomains.map((sub, index) => <li key={index}>{sub}</li>)}
                    </ul>
                    <p>Files:</p>
                    <ul>
                        <li><a href={`http://localhost:8000/${result.files.subfinder}`} download>Subfinder Report</a></li>
                        <li><a href={`http://localhost:8000/${result.files.amass}`} download>Amass Report</a></li>
                        <li><a href={`http://localhost:8000/${result.files.combined}`} download>Combined Report</a></li>
                        <li><a href={`http://localhost:8000/${result.files.nmap}`} download>Nmap Report</a></li>
                        <li><a href={`http://localhost:8000/${result.files.dnsx}`} download>DNSX Report</a></li>
                        <li><a href={`http://localhost:8000/${result.files.httpx}`} download>HTTPX Report</a></li>
                    </ul>
                    <p>Scan Time: {new Date(result.scan_time).toLocaleString()}</p>
                </div>
            ))}
        </div>
    );
}

export default ScanResult