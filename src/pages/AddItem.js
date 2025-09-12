// src/pages/AddItem.js
import React, { useState, useEffect } from "react";
import { db, auth, storage } from "../firebase";
import { collection, addDoc, serverTimestamp, onSnapshot, doc, deleteDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { AiOutlinePlus, AiOutlineDelete,AiOutlineFileImage, AiOutlineClose } from "react-icons/ai";
import { motion, AnimatePresence } from "framer-motion";


export default function AddItem() {
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [period, setPeriod] = useState("2 days");
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState(null);

  const currentUser = auth.currentUser;

  useEffect(() => {
    if (!currentUser) return;

    const q = collection(db, "items");
    const unsub = onSnapshot(q, (snap) => {
      const userItems = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((it) => it.ownerId === currentUser.uid);
      setItems(userItems);
    });

    return () => unsub();
  }, [currentUser]);

  const showMsg = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return showMsg("Login required!", "error");

    try {
      let imageUrl = "";
      if (file) {
        const storageRef = ref(storage, `items/${currentUser.uid}_${Date.now()}_${file.name}`);
        await uploadBytes(storageRef, file);
        imageUrl = await getDownloadURL(storageRef);
      }

      await addDoc(collection(db, "items"), {
        ownerId: currentUser.uid,
        name,
        description,
        borrowPeriod: period,
        imageUrl,
        available: true,
        borrowerId: null,
        createdAt: serverTimestamp(),
      });

      showMsg("📦 Item added successfully!");
      setName("");
      setDescription("");
      setPeriod("2 days");
      setFile(null);
      setShowForm(false);
    } catch (err) {
      showMsg(err.message, "error");
    }
  };

  const handleDelete = async (item) => {
    try {
      if (item.imageUrl) {
        const imageRef = ref(storage, item.imageUrl);
        await deleteObject(imageRef).catch(() => {});
      }
      await deleteDoc(doc(db, "items", item.id));
      showMsg("🗑️ Item deleted!", "success");
    } catch (err) {
      showMsg(err.message, "error");
    }
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      {/* Notification */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 px-5 py-3 rounded-lg shadow-lg text-white font-semibold z-50
              ${message.type === "success" ? "bg-green-500" : "bg-red-500"}`}
          >
            {message.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold text-gray-800">Your Lending Items</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-600 shadow-md transition transform hover:scale-105"
        >
          <AiOutlinePlus className="mr-2 text-lg" />
          {showForm ? "Cancel" : "Add Item"}
        </button>
      </div>

      {/* Add Item Form */}
       {/* <AnimatePresence>
        {showForm && (
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white p-6 rounded-xl shadow-lg mb-6 space-y-4"
          >
            <input
              required
              placeholder="Item Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              placeholder="Borrow Period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
            <button
              type="submit"
              className="bg-green-500 text-white px-5 py-2 rounded-lg hover:bg-green-600 shadow-md transition transform hover:scale-105"
            >
              Add Item
            </button>
          </motion.form>
        )}
      </AnimatePresence>  */}
<AnimatePresence>
  {showForm && (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ duration: 0.35, type: "spring", stiffness: 200 }}
      className="fixed inset-0 flex items-center justify-center z-50"
    >
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={() => setShowForm(false)}
      />

      {/* Modal content */}
      <div className="relative bg-white w-full max-w-md p-8 rounded-2xl shadow-2xl space-y-5 z-10">
        {/* Close Button */}
        <button
          type="button"
          onClick={() => setShowForm(false)}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 transition text-lg font-bold"
        >
          ✖
        </button>

        <h2 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
          <span>📦</span>
          <span>Add New Item</span>
        </h2>

        <input
          required
          placeholder="Item Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
        />
        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition resize-none"
        />
        <input
          placeholder="Borrow Period (e.g., 2 days)"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
        />

        {/* File Upload */}
        <label className="flex items-center space-x-2 cursor-pointer text-gray-600 hover:text-gray-800 transition">
          <span>🖼️ Upload Image</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files[0])}
            className="hidden"
          />
        </label>

        <motion.button
          type="submit"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-full bg-green-500 text-white font-semibold py-3 rounded-xl shadow-md hover:bg-green-600 transition-all"
        >
          Add Item
        </motion.button>
      </div>
    </motion.form>
  )}
</AnimatePresence>

      

      {/* Lending Items List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        <AnimatePresence>
          {items.map((item) => (
<motion.div
  key={item.id}
  layout
  initial={{ opacity: 0, y: 20, scale: 0.95 }}
  animate={{ opacity: 1, y: 0, scale: 1 }}
  exit={{ opacity: 0, y: 10, scale: 0.9 }}
  whileHover={{ scale: 1.03, boxShadow: "0 20px 30px rgba(0,0,0,0.15)" }}
  className="relative bg-gradient-to-br from-white/70 to-indigo-50/70 backdrop-blur-md border border-gray-200 rounded-2xl p-4 shadow-md transition-all duration-300"
>
  {item.imageUrl && (
    <motion.img
      src={item.imageUrl}
      alt={item.name}
      className="w-full h-48 object-cover rounded-xl mb-4 border border-gray-100"
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.3 }}
    />
  )}
  <h4 className="font-bold text-lg text-gray-800 mb-1 flex items-center">
    📦 {item.name}
  </h4>
  <p className="text-gray-600 mb-1 line-clamp-2">{item.description}</p>
  <p className="text-gray-500 mb-2 flex items-center">
    ⏳ Period: <span className="ml-1 font-medium">{item.borrowPeriod}</span>
  </p>

  {/* Delete button */}
  <motion.button
    onClick={() => handleDelete(item)}
    className="absolute top-3 right-3 text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-100 shadow-md"
    whileHover={{ scale: 1.2 }}
    whileTap={{ scale: 0.9 }}
    title="Delete Item"
  >
    <AiOutlineDelete size={22} />
  </motion.button>
</motion.div>

          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
