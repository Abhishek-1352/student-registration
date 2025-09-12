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
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Profile Info */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <p><span className="font-semibold">Name:</span> {userDoc?.name}</p>
            <p><span className="font-semibold">Email:</span> {userDoc?.email}</p>
            <p><span className="font-semibold">Score:</span> {userDoc?.score ?? 0}</p>
            <p><span className="font-semibold">Trust Score:</span> {userDoc?.trustScore ?? 0}</p>
          </div>
        </div>

        {/* History */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Your Completed History</h3>
          {history.length === 0 && (
            <p className="text-gray-500">No history yet.</p>
          )}
          <div className="space-y-4">
            {history.map(h => (
              <div key={h.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                <p><span className="font-semibold">Item:</span> {h.itemId}</p>
                <p><span className="font-semibold">Borrower:</span> {h.borrowerId}</p>
                <p>
                  <span className="font-semibold">Returned:</span>{" "}
                  {h.returnedAt?.toDate ? h.returnedAt.toDate().toLocaleString() : h.returnedAt || "Not returned"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
