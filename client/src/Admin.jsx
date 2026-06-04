import React, { useEffect, useState, useRef } from "react";
import gsap from "gsap";
import { apiBaseUrl } from "./constant";

const Admin = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const tableRef = useRef(null);
  const titleRef = useRef(null);

  const fetchWaitlist = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${apiBaseUrl}/admin/view/waitlist`);
      const data = await res.json();

      if (res.ok) {
        setUsers(data.users || []);
      } else {
        console.log(data.message);
      }
    } catch (err) {
      console.error("Error fetching waitlist:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWaitlist();
  }, []);

  useEffect(() => {
    if (!loading) {
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: -20 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }
      );

      gsap.fromTo(
        tableRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay: 0.2 }
      );
    }
  }, [loading]);

  return (
    <div className="min-h-screen bg-[#0a192f] text-white px-6 py-10">
      {/* Header */}
      <h1
        ref={titleRef}
        className="text-3xl md:text-4xl font-bold mb-8 tracking-wide"
      >
        Waitlist Admin Dashboard
      </h1>

      {/* Loading */}
      {loading ? (
        <div className="text-gray-300 animate-pulse">
          Loading waitlist users...
        </div>
      ) : (
        <div
          ref={tableRef}
          className="overflow-x-auto rounded-2xl border border-white/10 shadow-lg"
        >
          <table className="w-full text-left">
            <thead className="bg-white/5 text-gray-300 uppercase text-sm">
              <tr>
                <th className="p-4">#</th>
                <th className="p-4">Email</th>
                <th className="p-4">Name</th>
                <th className="p-4">Joined At</th>
              </tr>
            </thead>

            <tbody>
              {users.length > 0 ? (
                users.map((user, index) => (
                  <tr
                    key={user._id || index}
                    className="border-t border-white/5 hover:bg-white/5 transition"
                  >
                    <td className="p-4 text-gray-400">{index + 1}</td>
                    <td className="p-4">{user.email || "N/A"}</td>
                    <td className="p-4">{user.name || "Unknown"}</td>
                    <td className="p-4 text-gray-400">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="4"
                    className="p-6 text-center text-gray-400"
                  >
                    No users in waitlist yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Admin;