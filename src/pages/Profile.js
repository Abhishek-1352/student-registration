// src/pages/Profile.js
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";

export default function Profile() {
  const { currentUser, userDoc } = useAuth();
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, "history"), where("lenderId", "==", currentUser.uid));
    const q2 = query(collection(db, "history"), where("borrowerId", "==", currentUser.uid));

    const unsub1 = onSnapshot(q, snap => {
      setHistory(prev => {
        const arr = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        return [...arr, ...prev.filter(p => !arr.find(a => a.id === p.id))];
      });
    });
    const unsub2 = onSnapshot(q2, snap => {
      setHistory(prev => {
        const arr = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        return [...arr, ...prev.filter(p => !arr.find(a => a.id === p.id))];
      });
    });

    return () => { unsub1(); unsub2(); };
  }, [currentUser]);

  return (
    <div>
      <h2>Profile</h2>
      <p><strong>Name:</strong> {userDoc?.name}</p>
      <p><strong>Email:</strong> {userDoc?.email}</p>
      <p><strong>Score:</strong> {userDoc?.score ?? 0}</p>
      <p><strong>Trust Score:</strong> {userDoc?.trustScore ?? 0}</p>

      <h3>Your Completed History</h3>
      {history.length === 0 && <p>No history yet.</p>}
      {history.map(h => (
        <div key={h.id} style={{ border: "1px solid #eee", padding: 8, marginBottom: 6 }}>
          <p><strong>Item:</strong> {h.itemId}</p>
          <p><strong>Borrower:</strong> {h.borrowerId}</p>
          <p><strong>Returned:</strong> {h.returnedAt?.toDate ? h.returnedAt.toDate().toLocaleString() : h.returnedAt}</p>
        </div>
      ))}
    </div>
  );
}
