// src/pages/BorrowItems.js
import React, { useEffect, useState } from "react";
import { db, auth } from "../firebase";
import { collection, getDocs, doc, updateDoc, addDoc, onSnapshot, query, where } from "firebase/firestore";

export default function BorrowItems() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const q = query(collection(db, "items"), where("available", "==", true));
    const unsub = onSnapshot(q, snap => {
      setItems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  const handleBorrow = async (item) => {
    const user = auth.currentUser;
    if (!user) return alert("Login required");
    try {
      // mark item unavailable and set borrowerId
      await updateDoc(doc(db, "items", item.id), {
        available: false,
        borrowerId: user.uid
      });

      // create borrowing record
      await addDoc(collection(db, "borrowing"), {
        itemId: item.id,
        lenderId: item.ownerId,
        borrowerId: user.uid,
        status: "accepted",
        createdAt: new Date()
      });

      alert("Borrowed — contact lender to arrange pickup.");
    } catch (err) {
      alert(err.message);
    }
  };

  const filtered = items.filter(it =>
    it.name?.toLowerCase().includes(search.toLowerCase()) ||
    it.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h2>Browse Items to Borrow</h2>
      <input placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)} style={{ marginBottom: 12, width: "100%" }} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 12 }}>
        {filtered.map(item => (
          <div key={item.id} style={{ border: "1px solid #ddd", padding: 8, borderRadius: 6 }}>
            {item.imageUrl && <img src={item.imageUrl} alt={item.name} style={{ width: "100%", height: 130, objectFit: "cover" }} />}
            <h4>{item.name}</h4>
            <p>{item.description}</p>
            <p>Period: {item.borrowPeriod}</p>
            <p>Owner: {item.ownerId}</p>
            <button onClick={() => handleBorrow(item)}>Borrow</button>
          </div>
        ))}
      </div>
    </div>
  );
}
