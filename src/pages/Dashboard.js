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
         
         
    </div>
  );
}
