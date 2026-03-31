// src/components/Expenses/ReceiptScanner.jsx
// Mock receipt OCR — in production, wire to Google Vision API or AWS Textract
import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Upload, Loader, CheckCircle, X } from 'lucide-react';
import toast from 'react-hot-toast';

// Simulated OCR extraction patterns
const MOCK_RECEIPTS = [
  { merchant:'Swiggy', amount:680, category:'Food', description:'Swiggy Food Delivery' },
  { merchant:'Rapido', amount:120, category:'Transport', description:'Rapido Cab Ride' },
  { merchant:'Amazon', amount:2340, category:'Shopping', description:'Amazon Online Order' },
  { merchant:'BESCOM', amount:1450, category:'Bills', description:'BESCOM Electricity Bill' },
  { merchant:'BigBasket', amount:2200, category:'Food', description:'BigBasket Grocery' },
];

export default function ReceiptScanner({ onExtracted }) {
  const [scanning, setScanning] = useState(false);
  const [result, setResult]     = useState(null);
  const [preview, setPreview]   = useState(null);
  const fileRef = useRef(null);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = e => setPreview(e.target.result);
    reader.readAsDataURL(file);

    // Simulate OCR processing
    setScanning(true);
    setResult(null);

    setTimeout(() => {
      // Pick a random mock result
      const mock = MOCK_RECEIPTS[Math.floor(Math.random() * MOCK_RECEIPTS.length)];
      setResult(mock);
      setScanning(false);
      toast.success('Receipt scanned successfully!');
    }, 2200);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const useResult = () => {
    if (result && onExtracted) {
      onExtracted(result);
      setResult(null);
      setPreview(null);
    }
  };

  return (
    <div>
      {/* Drop zone */}
      <div
        style={{ border:'2px dashed var(--border2)', borderRadius:'var(--radius)', padding:'28px 20px', textAlign:'center', cursor:'pointer', transition:'all 0.2s', background: scanning ? 'var(--accent-soft)' : 'transparent' }}
        onClick={() => fileRef.current?.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={handleDrop}
      >
        <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={e => handleFile(e.target.files[0])} />

        {!preview && !scanning && (
          <>
            <Upload size={28} style={{ color:'var(--text3)', margin:'0 auto 10px' }} />
            <div style={{ fontSize:14, fontWeight:500, marginBottom:4 }}>Upload Receipt</div>
            <div style={{ fontSize:12, color:'var(--text3)' }}>Drag & drop or click to browse · JPG, PNG, HEIC</div>
          </>
        )}

        {preview && (
          <img src={preview} alt="Receipt" style={{ maxHeight:120, maxWidth:'100%', borderRadius:8, objectFit:'contain' }} />
        )}

        <AnimatePresence>
          {scanning && (
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} style={{ marginTop:12 }}>
              <Loader size={22} style={{ color:'var(--accent)', animation:'spin 0.8s linear infinite', margin:'0 auto 8px' }} />
              <div style={{ fontSize:13, color:'var(--accent2)' }}>Scanning receipt...</div>
              <div style={{ fontSize:11, color:'var(--text3)', marginTop:4 }}>Extracting amount and merchant details</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Extracted result */}
      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
            style={{ marginTop:12, padding:14, background:'var(--green-soft)', border:'1px solid rgba(34,201,138,0.2)', borderRadius:'var(--radius-sm)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:10 }}>
              <CheckCircle size={14} style={{ color:'var(--green)' }} />
              <span style={{ fontSize:13, fontWeight:500, color:'var(--green)' }}>Receipt extracted!</span>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, fontSize:13 }}>
              <div><span style={{ color:'var(--text3)' }}>Merchant:</span> <strong>{result.merchant}</strong></div>
              <div><span style={{ color:'var(--text3)' }}>Amount:</span> <strong style={{ color:'var(--red)' }}>₹{result.amount}</strong></div>
              <div><span style={{ color:'var(--text3)' }}>Category:</span> <strong>{result.category}</strong></div>
            </div>
            <div style={{ display:'flex', gap:8, marginTop:12 }}>
              <button className="btn btn-primary" style={{ fontSize:12, padding:'6px 12px' }} onClick={useResult}>Use This Data</button>
              <button className="btn btn-ghost" style={{ fontSize:12, padding:'6px 12px' }} onClick={() => { setResult(null); setPreview(null); }}>
                <X size={12} /> Dismiss
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
