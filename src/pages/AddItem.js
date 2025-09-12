// src/pages/AddItem.js
import React, { useState } from "react";
import { storage, db, auth } from "../firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function AddItem() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [period, setPeriod] = useState("2 days");
  const [file, setFile] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    try {
      let imageUrl = "";
      if (file) {
        const storageRef = ref(storage, `items/${user.uid}_${Date.now()}_${file.name}`);
        await uploadBytes(storageRef, file);
        imageUrl = await getDownloadURL(storageRef);
      }

      await addDoc(collection(db, "items"), {
        ownerId: user.uid,
        name,
        description,
        borrowPeriod: period,
        imageUrl,
        available: true,
        borrowerId: null,
        createdAt: serverTimestamp()
      });

      alert("Item added");
      navigate("/");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 600 }}>
      <h2>Add Item to Lend</h2>
      <input required placeholder="Item name" value={name} onChange={e=>setName(e.target.value)} style={{ display: "block", width: "100%", marginBottom: 8 }} />
      <textarea placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} style={{ display: "block", width: "100%", marginBottom: 8 }} />
      <input placeholder="Borrow period (e.g. 2 days)" value={period} onChange={e=>setPeriod(e.target.value)} style={{ display: "block", width: "100%", marginBottom: 8 }} />
      <input type="file" accept="image/*" onChange={e=>setFile(e.target.files[0])} style={{ marginBottom: 12 }} />
      <button type="submit">Add Item</button>
    </form>
  );
}
