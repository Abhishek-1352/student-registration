// // src/pages/BorrowItems.js
// import React, { useEffect, useState } from "react";
// import { db, auth } from "../firebase";
// import {
//   collection,
//   doc,
//   updateDoc,
//   addDoc,
//   onSnapshot,
//   query,
//   where,
// } from "firebase/firestore";

// export default function BorrowItems() {
//   const [items, setItems] = useState([]);
//   const [search, setSearch] = useState("");
//   const [currentUser, setCurrentUser] = useState(null);

//   useEffect(() => {
//     // track logged in user
//     const unsubAuth = auth.onAuthStateChanged((user) => {
//       setCurrentUser(user);
//     });

//     // fetch available items
//     const q = query(collection(db, "items"), where("available", "==", true));
//     const unsubItems = onSnapshot(q, (snap) => {
//       setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
//     });

//     return () => {
//       unsubAuth();
//       unsubItems();
//     };
//   }, []);

//   const handleBorrow = async (item) => {
//     if (!currentUser) return alert("Login required");

//     // ✅ prevent borrowing own item
//     if (currentUser.uid === item.ownerId) {
//       alert("You cannot borrow your own item!");
//       return;
//     }

//     try {
//       // mark item unavailable and set borrowerId
//       await updateDoc(doc(db, "items", item.id), {
//         available: false,
//         borrowerId: currentUser.uid,
//       });

//       // create borrowing record
//       await addDoc(collection(db, "borrowing"), {
//         itemId: item.id,
//         lenderId: item.ownerId,
//         borrowerId: currentUser.uid,
//         status: "accepted",
//         createdAt: new Date(), // could use serverTimestamp()
//       });

//       alert("Borrowed — contact lender to arrange pickup.");
//     } catch (err) {
//       alert(err.message);
//     }
//   };

//   const filtered = items.filter(
//     (it) =>
//       it.name?.toLowerCase().includes(search.toLowerCase()) ||
//       it.description?.toLowerCase().includes(search.toLowerCase())
//   );

//   return (
//     <div>
//       <h2>Browse Items to Borrow</h2>
//       <input
//         placeholder="Search..."
//         value={search}
//         onChange={(e) => setSearch(e.target.value)}
//         style={{ marginBottom: 12, width: "100%" }}
//       />
//       <div
//         style={{
//           display: "grid",
//           gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))",
//           gap: 12,
//         }}
//       >
//         {filtered.map((item) => {
//           const isOwner = currentUser && currentUser.uid === item.ownerId;
//           return (
//             <div
//               key={item.id}
//               style={{
//                 border: "1px solid #ddd",
//                 padding: 8,
//                 borderRadius: 6,
//               }}
//             >
//               {item.imageUrl && (
//                 <img
//                   src={item.imageUrl}
//                   alt={item.name}
//                   style={{
//                     width: "100%",
//                     height: 130,
//                     objectFit: "cover",
//                     borderRadius: 4,
//                   }}
//                 />
//               )}
//               <h4>{item.name}</h4>
//               <p>{item.description}</p>
//               <p>Period: {item.borrowPeriod}</p>
//               <p>Owner: {item.ownerId}</p>

//               {!isOwner ? (
//                 <button onClick={() => handleBorrow(item)}>Borrow</button>
//               ) : (
//                 <button disabled style={{ opacity: 0.6 }}>
//                   Your Item
//                 </button>
//               )}
//             </div>
//           );
//         })}
//       </div>
//     </div>
//   );
// }

// src/pages/BorrowItems.js
import React, { useEffect, useState } from "react";
import { db, auth } from "../firebase";
import {
  collection,
  doc,
  updateDoc,
  addDoc,
  onSnapshot,
  query,
  where,
  getDoc,
} from "firebase/firestore";
import { FaSearch, FaClock, FaUser, FaBoxOpen } from "react-icons/fa";

export default function BorrowItems() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [userMap, setUserMap] = useState({}); // cache userId → name

  // fetch user name by UID and cache it
  const fetchUserName = async (uid) => {
    if (userMap[uid]) return userMap[uid];
    const userSnap = await getDoc(doc(db, "users", uid));
    if (userSnap.exists()) {
      const name = userSnap.data().name || "Unknown";
      setUserMap((prev) => ({ ...prev, [uid]: name }));
      return name;
    }
    return "Unknown";
  };

  useEffect(() => {
    // track logged in user
    const unsubAuth = auth.onAuthStateChanged((user) => setCurrentUser(user));

    // fetch available items
    const q = query(collection(db, "items"), where("available", "==", true));
    const unsubItems = onSnapshot(q, async (snap) => {
      const itemList = await Promise.all(
        snap.docs.map(async (d) => {
          const data = d.data();
          const ownerName = await fetchUserName(data.ownerId);
          return { id: d.id, ...data, ownerName };
        })
      );
      setItems(itemList);
    });

    return () => {
      unsubAuth();
      unsubItems();
    };
  }, []);

  const handleBorrow = async (item) => {
    if (!currentUser) return alert("Login required");

    // prevent borrowing own item
    if (currentUser.uid === item.ownerId) {
      alert("You cannot borrow your own item!");
      return;
    }

    try {
      await updateDoc(doc(db, "items", item.id), {
        available: false,
        borrowerId: currentUser.uid,
      });

      await addDoc(collection(db, "borrowing"), {
        itemId: item.id,
        lenderId: item.ownerId,
        borrowerId: currentUser.uid,
        status: "accepted",
        createdAt: new Date(),
      });

      alert("🎉 Borrowed! Contact lender to arrange pickup.");
    } catch (err) {
      alert(err.message);
    }
  };

  const filtered = items.filter(
    (it) =>
      it.name?.toLowerCase().includes(search.toLowerCase()) ||
      it.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-r from-purple-50 via-pink-50 to-indigo-50 p-6">
      <h2 className="text-3xl font-bold text-indigo-600 mb-6 flex items-center gap-2">
        <FaBoxOpen className="text-purple-500" /> Browse Items to Borrow
      </h2>

      {/* Search Bar */}
      <div className="flex items-center mb-6 border rounded-xl px-3 py-2 shadow-sm bg-white max-w-md transition focus-within:ring-2 focus-within:ring-indigo-400">
        <FaSearch className="text-gray-400 mr-2" />
        <input
          placeholder="Search items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full outline-none"
        />
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {filtered.map((item) => {
          const isOwner = currentUser && currentUser.uid === item.ownerId;
          return (
            <div
              key={item.id}
              className="bg-white shadow-md rounded-2xl p-4 flex flex-col transition-transform transform hover:scale-105 hover:shadow-lg"
            >
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-40 object-cover rounded-lg mb-3"
                />
              )}

              <h4 className="text-lg font-semibold text-gray-800 mb-1">
                {item.name}
              </h4>
              <p className="text-sm text-gray-600 mb-2">{item.description}</p>

              <div className="text-sm text-gray-500 flex items-center gap-2 mb-1">
                <FaClock className="text-indigo-400" /> {item.borrowPeriod}
              </div>
              <div className="text-sm text-gray-500 flex items-center gap-2 mb-3">
                <FaUser className="text-pink-400" /> {item.ownerName}
              </div>

              {!isOwner ? (
                <button
                  onClick={() => handleBorrow(item)}
                  className="mt-auto bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-2 rounded-xl shadow hover:opacity-90 transition transform hover:scale-105"
                >
                  🤝 Borrow
                </button>
              ) : (
                <button
                  disabled
                  className="mt-auto bg-gray-300 text-gray-600 font-semibold py-2 rounded-xl cursor-not-allowed"
                >
                  Your Item
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
