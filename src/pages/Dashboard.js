// src/pages/Dashboard.js
import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import OptionsBar from "../components/OptionsBar";

export default function Dashboard() {
  const { currentUser, userDoc } = useAuth();
  const [myItems, setMyItems] = useState([]);

  useEffect(() => {
    if (!currentUser) return;
    // list items owned by current user
    const q = query(collection(db, "items"), where("ownerId", "==", currentUser.uid));
    const unsub = onSnapshot(q, snap => {
      setMyItems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [currentUser]);

  return (
    <div>
         
         

      <h2>Welcome {userDoc?.name ?? currentUser?.email}</h2>
      <p>Points: {userDoc?.score ?? 0} | Trust: {userDoc?.trustScore ?? 0}</p>

      <section style={{ marginTop: 24 }}>
        <h3>Your Items</h3>
        {myItems.length === 0 && <p>You haven't added any items yet. <Link to="/add">Add one</Link>.</p>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 12 }}>
          {myItems.map(it => (
            <div key={it.id} style={{ border: "1px solid #ddd", padding: 8, borderRadius: 6 }}>
              {it.imageUrl && <img src={it.imageUrl} alt={it.name} style={{ width: "100%", height: 130, objectFit: "cover" }} />}
              <h4>{it.name}</h4>
              <p>{it.description}</p>
              <p>{it.available ? "Available" : "Lent out"}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
