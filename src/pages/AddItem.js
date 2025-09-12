
import React, { useState } from "react";
import { storage, db, auth } from "../firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { FaBoxOpen, FaFileImage, FaClock, FaAlignLeft } from "react-icons/fa";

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
        const storageRef = ref(
          storage,
          `items/${user.uid}_${Date.now()}_${file.name}`
        );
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
        createdAt: serverTimestamp(),
      });

      alert("🎉 Item added successfully!");
      navigate("/");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-white shadow-xl rounded-2xl p-8 transition-transform transform hover:scale-[1.01]"
      >
        <h2 className="text-3xl font-bold text-indigo-600 mb-6 text-center flex items-center justify-center gap-2">
          <FaBoxOpen className="text-indigo-500" /> Add Item to Lend
        </h2>

        {/* Item Name */}
        <div className="mb-4">
          <label className="block font-semibold mb-2 text-gray-700">
            Item Name
          </label>
          <div className="flex items-center border rounded-lg px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-indigo-400 transition">
            <FaBoxOpen className="text-gray-400 mr-2" />
            <input
              required
              placeholder="Enter item name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full outline-none"
            />
          </div>
        </div>

        {/* Description */}
        <div className="mb-4">
          <label className="block font-semibold mb-2 text-gray-700">
            Description
          </label>
          <div className="flex items-start border rounded-lg px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-indigo-400 transition">
            <FaAlignLeft className="text-gray-400 mt-1 mr-2" />
            <textarea
              placeholder="Describe your item..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full outline-none resize-none"
            />
          </div>
        </div>

        {/* Borrow Period */}
        <div className="mb-4">
          <label className="block font-semibold mb-2 text-gray-700">
            Borrow Period
          </label>
          <div className="flex items-center border rounded-lg px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-indigo-400 transition">
            <FaClock className="text-gray-400 mr-2" />
            <input
              placeholder="e.g. 2 days"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full outline-none"
            />
          </div>
        </div>

        {/* Image Upload */}
        <div className="mb-6">
          <label className="block font-semibold mb-2 text-gray-700">
            Upload Image
          </label>
          <div className="flex items-center border-dashed border-2 rounded-lg px-4 py-6 cursor-pointer hover:border-indigo-400 transition">
            <FaFileImage className="text-indigo-400 text-2xl mr-3" />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3 rounded-xl shadow-md hover:opacity-90 transition transform hover:scale-105"
        >
          🚀 Add Item
        </button>
      </form>
    </div>
  );
}
