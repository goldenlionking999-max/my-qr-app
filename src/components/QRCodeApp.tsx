"use client";

import React, { useState, useRef, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Link as LinkIcon, Type, Wifi, Contact, Palette, Type as TextIcon } from 'lucide-react';
import styles from '../app/page.module.css';

type TabType = 'url' | 'text' | 'wifi' | 'vcard';

export default function QRCodeApp() {
  const [activeTab, setActiveTab] = useState<TabType>('url');
  
  // Data States
  const [url, setUrl] = useState('https://example.com');
  const [text, setText] = useState('Hello World');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiEncryption, setWifiEncryption] = useState('WPA');
  const [vcardName, setVcardName] = useState('');
  const [vcardPhone, setVcardPhone] = useState('');
  const [vcardEmail, setVcardEmail] = useState('');

  // Customization States
  const [fgColor, setFgColor] = useState('#1e293b');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [frameText, setFrameText] = useState('SCAN ME');

  const svgRef = useRef<SVGSVGElement>(null);

  // Generate the actual string to be encoded
  const getQRValue = () => {
    switch (activeTab) {
      case 'url': return url || 'https://';
      case 'text': return text || ' ';
      case 'wifi': return `WIFI:T:${wifiEncryption};S:${wifiSsid};P:${wifiPassword};;`;
      case 'vcard': return `BEGIN:VCARD\nVERSION:3.0\nFN:${vcardName}\nTEL:${vcardPhone}\nEMAIL:${vcardEmail}\nEND:VCARD`;
      default: return ' ';
    }
  };

  const downloadSVG = () => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'qrcode.svg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadPNG = () => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    // Convert SVG to data URL
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const URLObject = window.URL || window.webkitURL;
    const url = URLObject.createObjectURL(svgBlob);
    
    img.onload = () => {
      // Set canvas dimensions (scale up for better quality)
      const scale = 4;
      canvas.width = 280 * scale;
      canvas.height = 320 * scale;
      if (ctx) {
        ctx.scale(scale, scale);
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, 280, 320);
        ctx.drawImage(img, 0, 0);
        const pngUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = pngUrl;
        link.download = 'qrcode.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      URLObject.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className={styles.container}>
      {/* Controls Panel */}
      <div className={`${styles.controlsPanel} glass-panel animate-fade-in`}>
        <div className={styles.header}>
          <h1 className="gradient-text">QR Code Generator</h1>
          <p>Create beautiful, custom QR codes in seconds.</p>
        </div>

        {/* Tabs */}
        <div className={styles.tabs}>
          <button 
            className={`${styles.tab} ${activeTab === 'url' ? styles.active : ''}`}
            onClick={() => setActiveTab('url')}
          ><LinkIcon size={16} style={{marginRight: 6, verticalAlign: 'middle'}}/> URL</button>
          <button 
            className={`${styles.tab} ${activeTab === 'text' ? styles.active : ''}`}
            onClick={() => setActiveTab('text')}
          ><Type size={16} style={{marginRight: 6, verticalAlign: 'middle'}}/> Text</button>
          <button 
            className={`${styles.tab} ${activeTab === 'wifi' ? styles.active : ''}`}
            onClick={() => setActiveTab('wifi')}
          ><Wifi size={16} style={{marginRight: 6, verticalAlign: 'middle'}}/> WiFi</button>
          <button 
            className={`${styles.tab} ${activeTab === 'vcard' ? styles.active : ''}`}
            onClick={() => setActiveTab('vcard')}
          ><Contact size={16} style={{marginRight: 6, verticalAlign: 'middle'}}/> vCard</button>
        </div>

        {/* Input Fields */}
        <div className="form-group">
          {activeTab === 'url' && (
            <div>
              <label className="form-label">Website URL</label>
              <input type="url" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://example.com" />
            </div>
          )}
          
          {activeTab === 'text' && (
            <div>
              <label className="form-label">Text Content</label>
              <textarea rows={4} value={text} onChange={e => setText(e.target.value)} placeholder="Enter your text here..." />
            </div>
          )}
          
          {activeTab === 'wifi' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="form-label">Network Name (SSID)</label>
                <input type="text" value={wifiSsid} onChange={e => setWifiSsid(e.target.value)} placeholder="My Network" />
              </div>
              <div>
                <label className="form-label">Password</label>
                <input type="password" value={wifiPassword} onChange={e => setWifiPassword(e.target.value)} placeholder="Password" />
              </div>
              <div>
                <label className="form-label">Encryption</label>
                <select value={wifiEncryption} onChange={e => setWifiEncryption(e.target.value)}>
                  <option value="WPA">WPA/WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">None</option>
                </select>
              </div>
            </div>
          )}
          
          {activeTab === 'vcard' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="form-label">Full Name</label>
                <input type="text" value={vcardName} onChange={e => setVcardName(e.target.value)} placeholder="John Doe" />
              </div>
              <div>
                <label className="form-label">Phone Number</label>
                <input type="tel" value={vcardPhone} onChange={e => setVcardPhone(e.target.value)} placeholder="+1 234 567 8900" />
              </div>
              <div>
                <label className="form-label">Email Address</label>
                <input type="email" value={vcardEmail} onChange={e => setVcardEmail(e.target.value)} placeholder="john@example.com" />
              </div>
            </div>
          )}
        </div>

        {/* Customization Options */}
        <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Palette size={20} className="gradient-text"/> Customization
          </h3>
          
          <div className={styles.settingsGroup}>
            <div>
              <label className="form-label">Foreground Color</label>
              <div className={styles.colorPicker}>
                <input type="color" className={styles.colorInput} value={fgColor} onChange={e => setFgColor(e.target.value)} />
                <span style={{fontFamily: 'monospace'}}>{fgColor}</span>
              </div>
            </div>
            
            <div>
              <label className="form-label">Background Color</label>
              <div className={styles.colorPicker}>
                <input type="color" className={styles.colorInput} value={bgColor} onChange={e => setBgColor(e.target.value)} />
                <span style={{fontFamily: 'monospace'}}>{bgColor}</span>
              </div>
            </div>
          </div>
          
          <div style={{ marginTop: '1.5rem' }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TextIcon size={16}/> Frame Text
            </label>
            <input type="text" value={frameText} onChange={e => setFrameText(e.target.value)} placeholder="SCAN ME" maxLength={20} />
          </div>
        </div>
      </div>

      {/* Live Preview Panel */}
      <div className={`${styles.previewPanel} animate-fade-in`} style={{ animationDelay: '0.1s' }}>
        <h2 style={{ marginBottom: '2rem', color: 'var(--text-primary)' }}>Live Preview</h2>
        
        {/* The Frame SVG containing the QR code */}
        <div className={styles.qrContainer} style={{ backgroundColor: bgColor }}>
          <svg 
            ref={svgRef}
            width="280" 
            height="320" 
            viewBox="0 0 280 320" 
            xmlns="http://www.w3.org/2000/svg"
            style={{ backgroundColor: bgColor }}
          >
            {/* Outer Frame with rounded corners */}
            <rect 
              x="10" y="10" 
              width="260" height="300" 
              rx="16" ry="16" 
              fill={bgColor} 
              stroke={fgColor} 
              strokeWidth="4" 
            />
            
            {/* Frame Text Container */}
            <rect 
              x="10" y="260" 
              width="260" height="50" 
              rx="16" ry="16" 
              fill={fgColor} 
            />
            
            {/* Fix overlapping corners of the text container */}
            <rect 
              x="10" y="250" 
              width="260" height="20" 
              fill={fgColor} 
            />

            {/* Render the QR Code within the frame */}
            <g transform="translate(40, 30)">
              <QRCodeSVG 
                value={getQRValue()} 
                size={200} 
                fgColor={fgColor} 
                bgColor={bgColor} 
                level="H" 
                includeMargin={false} 
              />
            </g>

            {/* Frame Text */}
            {frameText && (
              <text 
                x="140" 
                y="292" 
                fontFamily="'Outfit', sans-serif, Arial" 
                fontSize="22" 
                fontWeight="bold" 
                fill={bgColor} 
                textAnchor="middle"
                letterSpacing="2"
              >
                {frameText.toUpperCase()}
              </text>
            )}
          </svg>
        </div>

        <div className={styles.exportButtons}>
          <button className="btn btn-outline" onClick={downloadSVG}>
            <Download size={18} /> Download SVG
          </button>
          <button className="btn btn-primary" onClick={downloadPNG}>
            <Download size={18} /> Download PNG
          </button>
        </div>
      </div>
    </div>
  );
}
