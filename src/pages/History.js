// src/pages/History.js
import React, { useEffect, useState } from "react";
import { db, auth } from "../firebase";
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, updateDoc, serverTimestamp, increment } from "firebase/firestore";

export default function History() {
  const user = auth.currentUser;
  const [borrows, setBorrows] = useState([]);

  useEffect(() => {
    if (!user) return;
    // show borrowings where user is lender or borrower
    const q = query(collection(db, "borrowing"), where("lenderId", "==", user.uid));
    const q2 = query(collection(db, "borrowing"), where("borrowerId", "==", user.uid));
    // merge real-time listeners
    const unsub1 = onSnapshot(q, snap => {
      setBorrows(prev => {
        const lenderList = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        // combine with others later (force refresh)
        return lenderList;
      });
    });
    const unsub2 = onSnapshot(q2, snap => {
      setBorrows(prev => {
        const borrowerList = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        // combine unique ids
        const map = new Map();
        prev.forEach(p => map.set(p.id, p));
        borrowerList.forEach(b => map.set(b.id, b));
        return Array.from(map.values());
      });
    });

    return () => { unsub1(); unsub2(); };
  }, [user]);

  const confirmReturn = async (b) => {
    // only lender confirms return
    if (user.uid !== b.lenderId) return alert("Only lender can confirm return.");
    try {
      // add to history
      await addDoc(collection(db, "history"), {
        itemId: b.itemId,
        lenderId: b.lenderId,
        borrowerId: b.borrowerId,
        returnedAt: serverTimestamp()
      });

      // delete borrowing record
      await deleteDoc(doc(db, "borrowing", b.id));

      // update item to available
      await updateDoc(doc(db, "items", b.itemId), {
        available: true,
        borrowerId: null
      });

      // award points to lender and increase borrower trust
      await updateDoc(doc(db, "users", b.lenderId), {
        score: increment(10)
      });
      await updateDoc(doc(db, "users", b.borrowerId), {
        trustScore: increment(1)
      });

      alert("Return confirmed and scores updated.");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <h2>Active Borrowings (Lender/Borrower)</h2>
      {borrows.length === 0 && <p>No active borrowings.</p>}
      {borrows.map(b => (
        <div key={b.id} style={{ border: "1px solid #eee", padding: 8, marginBottom: 8 }}>
          <p><strong>Item:</strong> {b.itemId}</p>
          <p><strong>Lender:</strong> {b.lenderId}</p>
          <p><strong>Borrower:</strong> {b.borrowerId}</p>
          <p><strong>Status:</strong> {b.status}</p>
          {user.uid === b.borrowerId && <small>Waiting for pickup / return confirmation by lender.</small>}
          {user.uid === b.lenderId && (
            <div>
              <button onClick={() => confirmReturn(b)}>Confirm Return</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
