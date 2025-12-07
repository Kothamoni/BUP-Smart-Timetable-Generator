import { useState } from "react";

// Assuming you have access to a library like Lucide React for icons
// (Keeping the SVG placeholders for structure)
const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-400 mr-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
);
const LockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-400 mr-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
);


type Props = {
  onLogin: () => void;
};

export default function LoginPage({ onLogin }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault(); 
    if (username === "admin" && password === "1234") {
      onLogin();
    } else {
      alert("Invalid credentials");
    }
  };

  return (
    <div className="flex min-h-screen w-full">
      
      {/* LEFT SIDE: SOFT GRADIENT (Blue/Indigo/Purple) */}
      <div 
        className="hidden md:block w-1/2 min-h-screen bg-gradient-to-br from-blue-200 via-indigo-200 to-purple-200" 
      />

      {/* RIGHT LOGIN: SOFT COLOR BACKGROUND */}
      <div 
        className="w-full md:w-1/2 flex items-center justify-center bg-blue-200" 
        style={{ backgroundColor: "#f3f8fcff" }} // Light Blue Background
      >
        {/* Login Box - WIDER AND MATCHING SOFT COLOR */}
        <div 
            // 🚀 FIX 1: Increased width to w-[480px]
            // 🚀 FIX 2: Changed background to matching soft indigo (bg-indigo-50)
            className=" w-[2000] p-10 rounded-4xl shadow-2xl" // Increased padding for space
            style={{ backgroundColor: "#f7f7f8ff" }} // Guaranteed very light indigo fallback (indigo-50)
        >
           <h1 className="flex items-center gap-2 text-3xl font-bold text-indigo-800">
              <img src="/images/bup.png" alt="BUP Logo" className="h-10 w-auto object-contain" />
              BUP Smart Timetable
            </h1>
          <p className="text-center text-gray-500 mb-8">Admin Login</p>
          
          <form onSubmit={handleLogin}>
            
            {/* Username Input with Icon */}
            <div className="relative flex items-center mb-4 border rounded-xl shadow-sm focus-within:ring-2 focus-within:ring-indigo-400 transition duration-150 bg-white">
                <UserIcon />
                <input
                    type="text"
                    placeholder="Username"
                    className="w-full px-1 py-3 bg-transparent focus:outline-none"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                />
            </div>

            {/* Password Input with Icon */}
            <div className="relative flex items-center mb-8 border rounded-xl shadow-sm focus-within:ring-2 focus-within:ring-indigo-400 transition duration-150 bg-white">
                <LockIcon />
                <input
                    type="password"
                    placeholder="Password"
                    className="w-full px-1 py-3 bg-transparent focus:outline-none"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
            </div>
            
            {/* Login Button */}
            <button
              type="submit" 
              className="w-full py-3 rounded-xl text-white font-semibold bg-indigo-600 hover:bg-indigo-700 transition duration-150 ease-in-out shadow-lg"
            >
              Login
            </button>
          </form>

          <p className="text-center text-sm text-gray-400 mt-6 cursor-pointer hover:text-gray-500">
            Forgot Password?
          </p>
        </div>
      </div>
    </div>
  );
}