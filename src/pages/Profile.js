
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase";
import { collection, query, where, onSnapshot, getDoc, doc } from "firebase/firestore";


import { motion } from "framer-motion";
import { User, Star, Shield, BookOpen, Calendar } from "lucide-react"; // nice icons

function Profile() {
  const { currentUser } = useAuth();
  const [userData, setUserData] = useState(null);
  const [history, setHistory] = useState([]);
  const [userMap, setUserMap] = useState({});

  // helper: fetch a user's name by id
  const fetchUserName = async (uid) => {
    if (userMap[uid]) return userMap[uid]; // cache hit
    const userDoc = await getDoc(doc(db, "users", uid));
    if (userDoc.exists()) {
      const name = userDoc.data().name || "Unknown";
      setUserMap((prev) => ({ ...prev, [uid]: name }));
      return name;
    }
    return "Unknown";
  };

  useEffect(() => {
    if (!currentUser) return;

    // get current user info
    getDoc(doc(db, "users", currentUser.uid)).then((docSnap) => {
      if (docSnap.exists()) setUserData(docSnap.data());
    });

    // listen to borrow history (as borrower or lender)
    const q1 = query(
      collection(db, "borrowing"),
      where("borrowerId", "==", currentUser.uid)
    );
    const q2 = query(
      collection(db, "borrowing"),
      where("lenderId", "==", currentUser.uid)
    );

    const unsub1 = onSnapshot(q1, async (snapshot) => {
      const recs = await Promise.all(
        snapshot.docs.map(async (d) => {
          const data = d.data();
          const borrowerName = await fetchUserName(data.borrowerId);
          const lenderName = await fetchUserName(data.lenderId);
          return { id: d.id, ...data, borrowerName, lenderName };
        })
      );
      setHistory((prev) => [...prev, ...recs]);
    });

    const unsub2 = onSnapshot(q2, async (snapshot) => {
      const recs = await Promise.all(
        snapshot.docs.map(async (d) => {
          const data = d.data();
          const borrowerName = await fetchUserName(data.borrowerId);
          const lenderName = await fetchUserName(data.lenderId);
          return { id: d.id, ...data, borrowerName, lenderName };
        })
      );
      setHistory((prev) => [...prev, ...recs]);
    });

    return () => {
      unsub1();
      unsub2();
    };
  }, [currentUser]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 p-6">
      {userData && (
        <motion.div
          className="mb-8 bg-white rounded-2xl shadow-lg p-6 border border-indigo-200"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-400 to-indigo-500 flex items-center justify-center text-white text-2xl font-bold shadow-md">
              <User size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-indigo-700 flex items-center gap-2">
                {userData.name} ✨
              </h2>
              <p className="text-gray-600">{userData.email}</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="flex items-center space-x-2 text-indigo-600">
              <Star className="text-yellow-500" size={20} />
              <span className="font-semibold">Score:</span>
              <span>{userData.score}</span>
            </div>
            <div className="flex items-center space-x-2 text-indigo-600">
              <Shield className="text-green-500" size={20} />
              <span className="font-semibold">Trust:</span>
              <span>{userData.trustScore}</span>
            </div>
          </div>
        </motion.div>
      )}

      <h3 className="text-xl font-bold text-indigo-800 mb-4 flex items-center gap-2">
        <BookOpen /> My Borrow/Lend History
      </h3>

      {history.length === 0 ? (
        <p className="text-gray-500">📭 No history found yet.</p>
      ) : (
        <motion.ul
          className="space-y-4"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.15 },
            },
          }}
        >
          {history.map((h) => (
            <motion.li
              key={h.id}
              className="border p-5 rounded-xl bg-white shadow-md hover:shadow-lg transition-all duration-300 border-indigo-100"
              whileHover={{ scale: 1.02 }}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 },
              }}
            >
              <p>
                <strong>📦 Item:</strong> {h.itemName}
              </p>
              <p>
                <strong>🤝 Lender:</strong> {h.lenderName}
              </p>
              <p>
                <strong>🙋 Borrower:</strong> {h.borrowerName}
              </p>
              <p>
                <strong>Status:</strong>{" "}
                <span
                  className={`px-2 py-1 rounded-lg text-sm font-semibold ${
                    h.status === "completed"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {h.status}
                </span>
              </p>
              {h.createdAt?.seconds && (
                <p className="flex items-center gap-1 text-gray-500 text-sm mt-2">
                  <Calendar size={14} />{" "}
                  {new Date(h.createdAt.seconds * 1000).toLocaleString()}
                </p>
              )}
            </motion.li>
          ))}
        </motion.ul>
      )}
    </div>
  );
}

export default Profile;

