const express = require('express');
const app = express();
const path = require('path');

app.use(express.json());
app.use(express.static('public'));

// 1. DATA USER (Sederhana untuk Login)
const users = [
    { username: 'admin', password: '123', role: 'admin' },
    { username: 'sembelih', password: '123', role: 'sembelih' },
    { username: 'penerimaan', password: '123', role: 'penerimaan' },
    { username: 'produksi', password: '123', role: 'produksi' }
];

// 2. DATABASE MURNI (In-Memory)
let db = {
    cabang: [],     
    penerimaan: [], 
    sembelih: { sapi: 0, kambing: 0 }, 
    produksi: { os: 0, ok: 0, ts: 0, tk: 0 }, 
    distribusi: []  
};

// --- ENDPOINT AUTHENTICATION ---

// API: Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        res.json({ success: true, role: user.role });
    } else {
        res.status(401).json({ success: false, message: "Username atau Password salah!" });
    }
});

// --- ENDPOINT DATA ---

// API: Ambil Seluruh Data
app.get('/api/data', (req, res) => {
    res.json(db);
});

// API: Simpan Data Berdasarkan Menu
app.post('/api/save', (req, res) => {
    const { menu, data } = req.body;
    
    try {
        if (menu === 'cabang') {
            const index = db.cabang.findIndex(c => c.nama === data.nama);
            if (index !== -1) {
                db.cabang[index] = data; 
            } else {
                db.cabang.push(data); 
            }
        } 
        else if (menu === 'distribusi') {
            const index = db.distribusi.findIndex(d => d.cabang === data.cabang);
            if (index !== -1) {
                db.distribusi[index] = data; 
            } else {
                db.distribusi.push(data); 
            }
        } 
        else if (menu === 'penerimaan') {
            db.penerimaan.push(data);
        } 
        else if (menu === 'sembelih') {
            db.sembelih[data.jenis] += parseInt(data.jumlah || 0);
        } 
        else if (menu === 'produksi') {
            db.produksi.os += parseInt(data.os || 0);
            db.produksi.ok += parseInt(data.ok || 0);
            db.produksi.ts += parseInt(data.ts || 0);
            db.produksi.tk += parseInt(data.tk || 0);
        }

        res.json({ 
            success: true, 
            message: `Data ${menu.toUpperCase()} berhasil diperbarui!` 
        });

    } catch (err) {
        console.error("Error Saving Data:", err);
        res.status(500).json({ success: false, message: "Terjadi kesalahan server." });
    }
});

// Jalankan Server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`================================================`);
    console.log(`   SISTEM MANAJEMEN QURBAN PUSAT 2 AKTIF        `);
    console.log(`   Akses melalui: http://localhost:${PORT}      `);
    console.log(`================================================`);
});