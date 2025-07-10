import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CountUp from './CountUp';

const GreenDash = () => {
  const [data, setData] = useState(null);
  const [selectedPanel, setSelectedPanel] = useState(null);

  useEffect(() => {
    const dummyData = {
      subfinder: {
        count: 322,
        list: [
          "admin.example.com",
          "mail.example.com",
          "shop.example.com",
          "dev.example.com"
        ]
      },
      amass: 29,
      dnsx: [
        { domain: "example.com", ip: "93.184.216.34" },
        { domain: "test.com", ip: "192.0.2.1" }
      ],
      httpx: [
        { url: "http://example.com", status: 200, title: "Example Domain" },
        { url: "https://site.io", status: 301, title: "Redirected Site" }
      ],
      nmap: [
        { ip: "192.168.0.10", port: "22", service: "ssh" },
        { ip: "10.0.0.2", port: "443", service: "https" }
      ],
      whatweb: [
        { url: "example.com", technologies: ["Apache", "WordPress"] },
        { url: "site.io", technologies: ["Nginx", "React"] }
      ],
      nuclei: [
        { target: "example.com", vulnerability: "XSS", severity: "high" },
        { target: "test.com", vulnerability: "SQL Injection", severity: "medium" }
      ]
    };

    setTimeout(() => {
      setData(dummyData);
    }, 1000);
  }, []);

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-neon-green font-mono text-3xl relative overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [1, 0.8, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="flex items-center gap-2 z-10"
        >
          <span className="glitch" data-text="Initializing">Initializing</span>
          <span className="animate-pulse">...</span>
        </motion.div>
        <div className="scanlines"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-neon-green font-mono p-8 space-y-12 relative overflow-hidden">
      {/* Scanlines Overlay */}
      <div className="scanlines"></div>

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center space-y-3"
      >
        <h1 className="text-6xl font-extrabold tracking-tight glitch" data-text="ATTACK SURFACE HUB">
          ATTACK SURFACE HUB
        </h1>
        <div className="flex items-center justify-center gap-2 text-lg text-neon-cyan">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-green opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-neon-green"></span>
          </span>
          <p className="terminal-prompt">[Status: LIVE | Protocol: AES-256 Encrypted]</p>
        </div>
      </motion.header>

      {/* Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card title="SUBFINDER SUBDOMAINS" value={data.subfinder.count} onClick={() => setSelectedPanel('subfinder')} />
        <Card title="AMASS RESULTS" value={data.amass} onClick={() => setSelectedPanel('amass')} />
        <Card title="DNSX RECORDS" value={data.dnsx.length} onClick={() => setSelectedPanel('dnsx')} />
        <Card title="HTTPX ENDPOINTS" value={data.httpx.length} onClick={() => setSelectedPanel('httpx')} />
        <Card title="NUCLEI VULNS" value={data.nuclei.length} onClick={() => setSelectedPanel('nuclei')} />
        <Card title="WHATWEB TECHS" value={data.whatweb.length} onClick={() => setSelectedPanel('whatweb')} />
      </div>

      {/* Panels */}
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8"
        >
          <Panel title="SUBFINDER SUBDOMAINS" isActive={selectedPanel === 'subfinder'}>
            {data.subfinder.list.map((domain, idx) => (
              <LogRow key={idx} col1={domain} col2="–" col3="Found" />
            ))}
          </Panel>
          <Panel title="DNSX RESOLUTION" isActive={selectedPanel === 'dnsx'}>
            {data.dnsx.map((entry, idx) => (
              <LogRow key={idx} col1={entry.domain} col2="→" col3={entry.ip} />
            ))}
          </Panel>
          <Panel title="HTTPX STATUS" isActive={selectedPanel === 'httpx'}>
            {data.httpx.map((entry, idx) => (
              <LogRow key={idx} col1={entry.url} col2={entry.status} col3={entry.title} />
            ))}
          </Panel>
          <Panel title="WHATWEB SCAN" isActive={selectedPanel === 'whatweb'}>
            {data.whatweb.map((entry, idx) => (
              <LogRow key={idx} col1={entry.url} col2="–" col3={entry.technologies.join(', ')} />
            ))}
          </Panel>
          <Panel title="NMAP ACTIVITY" isActive={selectedPanel === 'nmap'}>
            {data.nmap.map((entry, idx) => (
              <LogRow key={idx} col1={entry.ip} col2={entry.port} col3={entry.service} />
            ))}
          </Panel>
          <Panel title="NUCLEI FINDINGS" isActive={selectedPanel === 'nuclei'}>
            {data.nuclei.map((item, idx) => (
              <LogRow
                key={idx}
                col1={item.target}
                col2={item.vulnerability}
                col3={<span className={item.severity === 'high' ? 'text-red-500' : 'text-yellow-400'}>{item.severity.toUpperCase()}</span>}
              />
            ))}
          </Panel>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

const Card = ({ title, value, onClick }) => (
  <motion.div
    whileHover={{ scale: 1.05, rotateX: 5, rotateY: 5, boxShadow: '0 0 20px rgba(0, 255, 0, 0.5)' }}
    whileTap={{ scale: 0.95 }}
    className="glass-hacker rounded-lg p-6 cursor-pointer transform transition-all duration-300 relative group"
    onClick={onClick}
  >
    <div className="text-sm text-neon-cyan mb-2 tracking-widest glitch" data-text={title}>{title}</div>
    <div className="text-4xl font-bold text-neon-green">
      <CountUp to={value} duration={1.5} separator="," />
    </div>
    <div className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity bg-gradient-to-t from-neon-green/20 to-transparent rounded-lg"></div>
    <div className="absolute -top-2 -right-2 bg-neon-green text-black text-xs px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flicker">
      Details
    </div>
  </motion.div>
);


const Panel = ({ title, children, isActive }) => (
  <motion.div
    initial={{ y: 20, opacity: 0 }}
    animate={{ y: 0, opacity: 1, scale: isActive ? 1.02 : 1 }}
    className={`glass-hacker rounded-lg p-8 ${isActive ? 'border-2 border-neon-green' : ''}`}
  >
    <h2 className="text-2xl font-bold text-neon-green mb-6 tracking-widest glitch" data-text={title}>{title}</h2>
    <div className="space-y-3">{children}</div>
  </motion.div>
);

const LogRow = ({ col1, col2, col3 }) => (
  <motion.div
    whileHover={{ x: 5, backgroundColor: 'rgba(0, 255, 0, 0.1)' }}
    className="flex justify-between items-center text-sm border-b border-neon-green/20 py-3 rounded-lg transition-colors terminal-text"
  >
    <span className="flex-1 truncate pr-2">{col1}</span>
    <span className="w-12 text-center text-neon-cyan">{col2}</span>
    <span className="flex-1 text-right truncate">{col3}</span>
  </motion.div>
);

export default GreenDash;