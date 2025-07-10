import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { MdOutlineDashboard } from "react-icons/md";
import { FaPortrait } from "react-icons/fa";
import { FaBook } from "react-icons/fa";
import { FaWallet } from "react-icons/fa6";
import { IoIosLogIn } from "react-icons/io";
import ScanTrigger from './ScanTrigger';

const Dashboard = () => {
    const [results, setResults] = useState([]);

    useEffect(() => {
        axios.get("http://localhost:8000/result")
            .then(res => setResults(res.data.results))
            .catch(err => console.log(err));
    }, []);

    return (
        <div className="min-h-screen flex flex-col bg-white text-black">


            <div className="flex flex-col md:flex-row flex-1">


                <div className="w-full md:w-[80px] bg-white border-r flex md:flex-col items-center justify-between py-4 px-4 md:px-0 space-y-0 md:space-y-4">
                    <div className="flex space-x-4 md:flex-col md:space-x-0 md:space-y-4 items-center">
                        <div className="h-6 w-6 rounded"><MdOutlineDashboard className='h-6 w-6'/></div>
                        <div className="h-6 w-6 rounded"><FaPortrait className='h-6 w-6'/></div>
                        <div className="h-6 w-6 rounded"><FaBook className='h-6 w-6'/></div>
                        <div className="h-6 w-6 rounded"><FaWallet className='h-6 w-6'/></div>
                    </div>
                    <div className="h-6 w-6 rounded md:mt-auto"><IoIosLogIn className='h-6 w-6'/></div>
                </div>


                <div className="flex-1 flex flex-col">


                    <div className="bg-black text-white p-4 flex flex-col space-y-4">

                        {/* Top Row */}
                        <div className="flex flex-col md:flex-row md:justify-between space-y-2 md:space-y-0">
                            <div className="text-2xl md:text-3xl font-semibold">Vulnerability overview</div>
                            <div className="flex flex-wrap space-x-2">
                                <div className="h-6 w-20 bg-gray-700 rounded my-1"></div>
                                <div className="h-6 w-20 bg-gray-700 rounded my-1"></div>
                                <div className="h-6 w-20 bg-gray-700 rounded my-1"></div>
                                <div className="h-6 w-6 bg-gray-700 rounded my-1"></div>
                            </div>
                        </div>


                        <div className="flex flex-col lg:flex-row space-y-4 lg:space-y-0 lg:space-x-4">

                            <div className="flex-1 h-[250px] md:h-[350px] bg-gray-800 rounded-lg p-3">
                                <h6 className="text-lg md:text-xl">Entry Point Breakdown</h6>
                                <ScanTrigger />
                                {results.map((result, idx) => (
                                    <div key={idx}>
                                        <p><span className="text-red-500">Domain:</span> {result.domain}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="w-full md:w-[300px] h-[250px] md:h-[350px] rounded p-2 flex flex-col">
                                <h3 className="text-center text-lg md:text-xl mb-2">Main Assets</h3>
                                <div className="grid grid-cols-2 gap-2 flex-1">
                                    <div className="bg-violet-500 rounded-2xl flex flex-col items-center justify-center p-4 text-white space-y-2">
                                        {results.length > 0 ? (
                                            results.map((result, idx) => (
                                                <div key={idx} className="text-center">
                                                    <p className="text-sm uppercase tracking-wider text-white">Total Subdomains</p>
                                                    <h1 className="text-4xl font-bold">{result.total_subdomains}</h1>
                                                    <p className="text-xs mt-1 text-white">{result.domain}</p>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-gray-300">No Data Available</p>
                                        )}
                                    </div>
                                    <div className="bg-yellow-600 rounded-2xl flex items-center justify-center">
                                        <div className="rounded-2xl flex flex-col items-center justify-center p-4 text-black space-y-2">
                                            {results.length > 0 ? (
                                                results.map((result, idx) => (
                                                    <div key={idx} className="text-center">
                                                        <p className="text-sm uppercase tracking-wider text-black">Total Subdomains</p>
                                                        <h1 className="text-4xl font-bold">{result.total_subdomains}</h1>
                                                        <p className="text-xs mt-1 text-black">{result.domain}</p>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-gray-300">No Data Available</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="bg-red-500 rounded-2xl flex items-center justify-center">
                                        <div className="rounded-2xl flex flex-col items-center justify-center p-4 text-white space-y-2">
                                            {results.length > 0 ? (
                                                results.map((result, idx) => (
                                                    <div key={idx} className="text-center">
                                                        <ul>
                                                            <li><a href={`http://localhost:8000/${result.files.dnsx}`} download>DNSX Report</a></li>
                                                        </ul>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-gray-300">No Data Available</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="bg-gray-800 rounded-2xl flex items-center justify-center">
                                        <div className="rounded-2xl flex flex-col items-center justify-center p-4 text-white space-y-2">
                                            {results.length > 0 ? (
                                                results.map((result, idx) => (
                                                    <div key={idx} className="text-center">
                                                        <ul>
                                                            <li><a href={`http://localhost:8000/${result.files.httpx}`} download>HTTPX Report</a></li>
                                                        </ul>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-gray-300">No Data Available</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Bottom Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">

                        <div className="h-[220px] md:h-[270px] bg-gray-800/40 shadow-xl rounded-2xl p-2 flex flex-col">
                            <h3 className="text-center text-lg md:text-xl mb-2 font-semibold">Reporting</h3>
                            <div className="grid grid-cols-2 gap-2 flex-1">
                                <div className="bg-black rounded-2xl flex items-center justify-center">
                                    {results.length > 0 ? (
                                        results.map((result, idx) => (
                                            <div key={idx} className="text-center">
                                                <ul>
                                                    <li><li><a className="font-semibold text-white" href={`http://localhost:8000/${result.files.subfinder}`} download>Subfinder Report</a></li></li>
                                                </ul>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-gray-300">No Data Available</p>
                                    )}
                                </div>
                                <div className="bg-green-500 rounded-2xl flex items-center justify-center">
                                    <div className="bg-green-500 rounded-2xl flex items-center justify-center">
                                        {results.length > 0 ? (
                                            results.map((result, idx) => (
                                                <div key={idx} className="text-center">
                                                    <ul>
                                                        <li><a className="font-semibold text-white" href={`http://localhost:8000/${result.files.amass}`} download>Amass File</a></li>
                                                    </ul>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-gray-300">No Data Available</p>
                                        )}
                                    </div>
                                </div>
                                <div className=" bg-green-500 rounded-2xl flex items-center justify-center">
                                    <div className="bg-green-500 rounded-2xl flex items-center justify-center">
                                        {results.length > 0 ? (
                                            results.map((result, idx) => (
                                                <div key={idx} className="text-center">
                                                    <ul>
                                                        <li><a className="font-semibold text-white" href={`http://localhost:8000/${result.files.nmap}`} download>Nmap Report</a></li>
                                                    </ul>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-gray-300">No Data Available</p>
                                        )}
                                    </div>
                                </div>
                                <div className="bg-black rounded-2xl flex items-center justify-center">
                                    {results.map((result, idx) => (
                                        <div key={idx} className='text-center'>
                                            <ul>
                                                <li><a className='text-white font-bold' href={`http://localhost:8000/${result.files.combined}`} download>Combined Report</a></li>
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="h-[220px] md:h-[270px] bg-gray-800/40 shadow-xl rounded-2xl"></div>
                        <div className="h-[220px] md:h-[270px] bg-gray-800/40 shadow-xl rounded-2xl"></div>

                    </div>
                </div>
            </div>

        </div>
    );
};

export default Dashboard;
