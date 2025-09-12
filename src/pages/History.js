import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, query, where, onSnapshot, getDoc, doc } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";
import { FaUser, FaBoxOpen, FaCalendarAlt, FaCheckCircle } from "react-icons/fa";

function History() {
  const { currentUser } = useAuth();
  const [records, setRecords] = useState([]);
  const [userMap, setUserMap] = useState({});
  const [itemMap, setItemMap] = useState({});

  // Fetch user name by uid
  const fetchUserName = async (uid) => {
    if (userMap[uid]) return userMap[uid];
    const userDoc = await getDoc(doc(db, "users", uid));
    if (userDoc.exists()) {
      const name = userDoc.data().name || "Unknown";
      setUserMap(prev => ({ ...prev, [uid]: name }));
      return name;
    }
    return "Unknown";
  };

  // Fetch item name by itemId
  const fetchItemName = async (itemId) => {
    if (itemMap[itemId]) return itemMap[itemId];
    const itemDoc = await getDoc(doc(db, "items", itemId));
    if (itemDoc.exists()) {
      const name = itemDoc.data().name || "Unknown";
      setItemMap(prev => ({ ...prev, [itemId]: name }));
      return name;
    }
    return "Unknown";
  };

  useEffect(() => {
    if (!currentUser) return;

    const q1 = query(collection(db, "borrowing"), where("lenderId", "==", currentUser.uid));
    const q2 = query(collection(db, "borrowing"), where("borrowerId", "==", currentUser.uid));

    const processSnapshot = async (snapshot) => {
      const recs = await Promise.all(
        snapshot.docs.map(async (docSnap) => {
          const data = docSnap.data();
          const borrowerName = await fetchUserName(data.borrowerId);
          const lenderName = await fetchUserName(data.lenderId);
          const itemName = await fetchItemName(data.itemId);
          return { id: docSnap.id, ...data, borrowerName, lenderName, itemName };
        })
      );

      setRecords(prev => {
        const map = new Map(prev.map(r => [r.id, r]));
        recs.forEach(r => map.set(r.id, r));
        return Array.from(map.values());
      });
    };

    const unsub1 = onSnapshot(q1, processSnapshot);
    const unsub2 = onSnapshot(q2, processSnapshot);

    return () => {
      unsub1();
      unsub2();
    };
  }, [currentUser]);

  return (
    <div className="min-h-screen bg-gradient-to-r from-purple-50 via-pink-50 to-indigo-50 p-6">
      <h2 className="text-3xl font-bold text-indigo-600 mb-6 flex items-center gap-2">
        <FaBoxOpen className="text-purple-500" /> Borrowing History
      </h2>

      {records.length === 0 ? (
        <p className="text-gray-500">No records found. 📭</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {records.map(r => (
            <div
              key={r.id}
              className="bg-white shadow-md rounded-2xl p-4 flex flex-col transition-transform transform hover:scale-105 hover:shadow-lg"
            >
              <h4 className="text-lg font-semibold text-gray-800 mb-2">
                <FaBoxOpen className="inline text-indigo-400 mr-2" /> {r.itemName}
              </h4>
              <p className="text-gray-600 mb-1 flex items-center gap-2">
                <FaUser className="text-pink-400" /> Lender: {r.lenderName}
              </p>
              <p className="text-gray-600 mb-1 flex items-center gap-2">
                <FaUser className="text-green-400" /> Borrower: {r.borrowerName}
              </p>
              <p className="text-gray-500 mb-2 flex items-center gap-2">
                <FaCheckCircle className="text-indigo-300" /> Status: {r.status}
              </p>
              {r.createdAt?.seconds && (
                <p className="text-gray-400 text-sm flex items-center gap-2">
                  <FaCalendarAlt /> {new Date(r.createdAt.seconds * 1000).toLocaleString()}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default History;
