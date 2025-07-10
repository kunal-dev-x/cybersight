import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import BlurText from './BlurText'
import TrueFocus from './TrueFocus';
import DecryptedText from './DecryptedText';
import ScrollVelocity from './ScrollVelocity';
import subfinderLogo from '../assets/subfinder_logo.png';
import amassLogo from '../assets/amass_logo.png';
import nmapLogo from '../assets/nmap_logo.jpg';
import nucleiLogo from '../assets/nuclei_logo.png';
import whatwebLogo from '../assets/whatweb-logo.png';
import { useNavigate } from 'react-router-dom';

const Landing = () => {

    const navigate = useNavigate();

    const [key, setKey] = useState(0);
    const [velocity, setVelocity] = useState(0);

    const handleAnimationComplete = () => {
        console.log('Animation completed!');
    };

    useEffect(() => {
        setKey(Date.now());
    }, []);

    useEffect(() => {
        let lastScrollY = window.scrollY;
        let lastTime = Date.now();

        const handleScroll = () => {
            const newScrollY = window.scrollY;
            const currentTime = Date.now();

            const deltaY = newScrollY - lastScrollY;
            const deltaTime = currentTime - lastTime;

            const newVelocity = Math.abs(deltaY / (deltaTime || 1)) * 100; // Adjust multiplier for smoothness
            setVelocity(newVelocity);

            lastScrollY = newScrollY;
            lastTime = currentTime;
        };

        window.addEventListener("scroll", handleScroll);

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    const tools = [
        {
            name: "Subfinder",
            description:
                "Subfinder is an advanced passive subdomain enumeration tool that allows security researchers and bug bounty hunters to discover subdomains and understand an organization's external footprint.",
            image: subfinderLogo,
        },
        {
            name: "Amass",
            description:
                "Amass is a powerful asset discovery and reconnaissance framework designed for in-depth mapping of an organization's attack surface.",
            image: amassLogo,
        },
        {
            name: "Nmap",
            description:
                "Nmap, or Network Mapper, is one of the most popular tools for network discovery and security auditing. It helps administrators and penetration testers scan large networks quickly to identify live hosts, open ports, running services, operating system versions, and potential vulnerabilities.",
            image: nmapLogo,
        },
        {
            name: "Nuclei",
            description:
                "Nuclei is a fast, template-based vulnerability scanner developed for security automation and continuous monitoring. It enables researchers and engineers to write custom templates or use a vast community-driven library to detect a wide range of security issues, such as misconfigurations, outdated software, and known CVEs.",
            image: nucleiLogo,
        },
        {
            name: "WhatWeb",
            description:
                "WhatWeb is a next-generation web scanner that identifies and fingerprints web technologies used on websites. It detects server types, frameworks, CMS versions, analytics tools, plugins, and much more.",
            image: whatwebLogo,
        },
    ];





    return (
        <div>
            <div className="bg-black min-h-screen text-green-400 font-mono px-6 py-12 flex flex-col items-center justify-center">
                {/* Header */}
                <header className="w-full max-w-6xl flex justify-between items-center mb-12">
                    {/* <h1 className="text-2xl md:text-3xl font-bold tracking-tight">CyberSight</h1> */}
                    <TrueFocus
                        sentence="CyberSight.os"
                        manualMode={false}
                        blurAmount={5}
                        borderColor="green"
                        animationDuration={2}
                        pauseBetweenAnimations={1}
                        className="text-2xl md:text-3xl font-bold tracking-tight"
                    />

                    <nav className="space-x-6 hidden md:flex">
                        <a href="#" className="hover:text-green-300">Home</a>
                        <a href="#" className="hover:text-green-300">Features</a>
                        <a href="#" className="hover:text-green-300">Docs</a>
                        <a href="#" className="hover:text-green-300">Contact</a>
                    </nav>
                    <button className="md:hidden border border-green-500 px-3 py-1 text-green-500 rounded">
                        ☰
                    </button>
                </header>

                {/* Hero Section */}
                <section className="text-center max-w-3xl">
                    <BlurText
                        text="AI-Powered Cybersecurity Intelligence"
                        delay={200}
                        animateBy="words"
                        direction="top"
                        onAnimationComplete={handleAnimationComplete}
                        className="text-4xl md:text-4xl font-bold leading-tight mb-4 text-center"
                    />

                    {/* <p className="text-green-600 text-lg md:text-xl mb-8">
                        Monitor, detect, and neutralize threats in real-time using automation and data-driven algorithms.
                    </p> */}
                    <DecryptedText
                        key={key}
                        text="Monitor, detect, and neutralize threats in real-time using automation and data-driven algorithms."
                        speed={200}
                        className="text-green-600 text-lg md:text-xl mb-8"
                    />

                    <div className="flex flex-col md:flex-row items-center justify-center gap-4 mt-4">
                        <button onClick={() => navigate("/login")} className="bg-green-500 text-black font-bold px-6 py-3 rounded hover:bg-green-400 transition">
                            Get Started
                        </button>
                        <button className="border border-green-500 text-green-500 px-6 py-3 rounded hover:bg-green-700 hover:text-white transition">
                            View Demo
                        </button>
                    </div>
                </section>

                {/* Features Preview */}
                <section className="grid md:grid-cols-3 gap-6 mt-20 max-w-6xl text-left">
                    <div className="border border-green-800 bg-black/50 rounded-lg p-6 hover:bg-green-900/10 transition">
                        <h3 className="text-xl font-semibold mb-2 text-green-300">Threat Monitoring</h3>
                        <p className="text-green-500 text-sm">Real-time logs, port scanning, and activity tracking from multiple endpoints.</p>
                    </div>
                    <div className="border border-green-800 bg-black/50 rounded-lg p-6 hover:bg-green-900/10 transition">
                        <h3 className="text-xl font-semibold mb-2 text-green-300">Risk Prediction</h3>
                        <p className="text-green-500 text-sm">ML-powered risk scoring based on vulnerabilities and threat patterns.</p>
                    </div>
                    <div className="border border-green-800 bg-black/50 rounded-lg p-6 hover:bg-green-900/10 transition">
                        <h3 className="text-xl font-semibold mb-2 text-green-300">Automated Defense</h3>
                        <p className="text-green-500 text-sm">Auto-block malicious IPs, schedule scans, and integrate response workflows.</p>
                    </div>
                </section>

                <section className="mt-10">
                    <ScrollVelocity
                        texts={["Recon", "Secure"]}
                        velocity={velocity}
                        className="custom-scroll-text"
                    />
                </section>

                <section className="max-w-7xl mx-auto px-4 mt-32 space-y-32">
                    {tools.map((tool, index) => (
                        <motion.div
                            key={tool.name}
                            className={`relative flex flex-col md:flex-row ${index % 2 === 1 ? "md:flex-row-reverse" : ""
                                } items-center rounded-xl overflow-hidden border border-green-700 bg-gradient-to-br from-black/60 to-black/90 shadow-lg hover:shadow-green-500/30 transition-all duration-500`}
                            initial={{ opacity: 0, y: 50 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.9, ease: "easeOut" }}
                            viewport={{ once: true }}
                        >
                            {/* Image */}
                            <div className="relative w-full md:w-1/2 h-72 md:h-96 overflow-hidden group">
                                <img
                                    src={tool.image}
                                    alt={tool.name}
                                    className="object-cover w-full h-full transform group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-70 group-hover:opacity-50 transition-opacity duration-500"></div>
                            </div>

                            {/* Description */}
                            <div className="p-8 md:w-1/2 flex flex-col justify-center text-green-500">
                                <h3 className="text-3xl md:text-4xl font-bold text-green-300 mb-4 tracking-wide">
                                    {tool.name}
                                </h3>
                                <p className="text-lg md:text-xl leading-relaxed text-justify">
                                    {tool.description}
                                </p>
                                <div className="mt-6">
                                    <button className="bg-green-500 text-black px-6 py-2 rounded hover:bg-green-400 transition font-semibold">
                                        Learn More
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </section>


                <footer className="bg-black border-t border-green-800 py-12 mt-20 text-green-500 font-mono">
                    <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12">
                        {/* Brand & tagline */}
                        <div>
                            <h2 className="text-2xl font-bold text-green-300 mb-2">CyberSight.OS</h2>
                            <p className="text-green-500 text-sm">
                                Empowering next-gen cybersecurity with intelligent automation, proactive defense, and comprehensive visibility.
                            </p>
                        </div>

                        {/* Navigation links */}
                        <div className="flex flex-col space-y-3">
                            <h3 className="text-green-300 font-semibold text-lg">Quick Links</h3>
                            <a href="#" className="hover:text-green-300 transition">Home</a>
                            <a href="#" className="hover:text-green-300 transition">Features</a>
                            <a href="#" className="hover:text-green-300 transition">Documentation</a>
                            <a href="#" className="hover:text-green-300 transition">Contact</a>
                        </div>

                        {/* Social & contact */}
                        <div>
                            <h3 className="text-green-300 font-semibold text-lg mb-3">Follow Us</h3>
                            <div className="flex space-x-4">
                                {/* Twitter icon */}
                                <a href="#" aria-label="Twitter" className="hover:text-green-300 transition">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 fill-current" viewBox="0 0 24 24"><path d="M19.633 7.997c.013.176.013.353.013.53 0 5.41-4.118 11.646-11.646 11.646-2.313 0-4.464-.676-6.278-1.84.322.038.63.05.965.05 1.924 0 3.696-.655 5.103-1.763-1.804-.038-3.327-1.222-3.852-2.86.252.038.505.063.77.063.374 0 .748-.05 1.096-.137-1.879-.375-3.29-2.038-3.29-4.025v-.05c.553.307 1.18.491 1.85.517-1.097-.73-1.823-1.98-1.823-3.398 0-.748.202-1.447.554-2.047 2.014 2.475 5.03 4.09 8.422 4.266-.069-.299-.105-.61-.105-.922 0-2.24 1.823-4.064 4.065-4.064 1.17 0 2.226.492 2.97 1.273.924-.176 1.8-.517 2.584-.974-.302.942-.942 1.73-1.772 2.23.82-.101 1.604-.314 2.33-.63-.554.807-1.248 1.513-2.045 2.078z" /></svg>
                                </a>
                                {/* GitHub icon */}
                                <a href="#" aria-label="GitHub" className="hover:text-green-300 transition">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 fill-current" viewBox="0 0 24 24"><path d="M12 .5C5.37.5 0 5.86 0 12.44c0 5.28 3.438 9.75 8.205 11.325.6.111.82-.258.82-.577v-2.165c-3.338.726-4.033-1.415-4.033-1.415-.546-1.413-1.333-1.79-1.333-1.79-1.09-.762.083-.746.083-.746 1.205.085 1.838 1.266 1.838 1.266 1.07 1.864 2.807 1.325 3.492 1.012.108-.787.418-1.325.762-1.63-2.667-.313-5.467-1.354-5.467-6.027 0-1.33.46-2.417 1.205-3.267-.12-.313-.52-1.57.11-3.27 0 0 .993-.325 3.252 1.24.945-.263 1.953-.395 2.96-.4 1.006.005 2.015.137 2.96.4 2.258-1.565 3.25-1.24 3.25-1.24.63 1.7.23 2.957.112 3.27.75.85 1.203 1.937 1.203 3.267 0 4.685-2.803 5.71-5.475 6.02.43.38.823 1.123.823 2.265v3.355c0 .323.218.694.825.576C20.565 22.187 24 17.722 24 12.44 24 5.86 18.627.5 12 .5z" /></svg>
                                </a>
                                {/* LinkedIn icon */}
                                <a href="#" aria-label="LinkedIn" className="hover:text-green-300 transition">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 fill-current" viewBox="0 0 24 24"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zm.02 4.73H2v13.77h3V8.23zm7.5 0h-3v13.77h3v-7.28c0-4.06 5-4.4 5 0v7.28h3V14c0-6.29-7-6.06-8-2.96V8.23z" /></svg>
                                </a>
                            </div>
                        </div>
                    </div>

                    <div className="mt-10 text-sm text-green-700 text-center">
                        © {new Date().getFullYear()} CyberSight.OS. All rights reserved.
                    </div>
                </footer>


            </div>
        </div >
    )
}

export default Landing