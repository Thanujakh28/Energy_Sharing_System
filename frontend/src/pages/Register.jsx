import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "producer",
    houseId: "A",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/auth/register", form);

      alert("User Registered Successfully");
      navigate("/");

    } catch (error) {
      alert(error.response?.data?.message || "Registration Failed");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">

      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 p-8 rounded-xl w-[420px] shadow-lg"
      >

        <h1 className="text-3xl text-green-400 font-bold text-center mb-6">
          Register
        </h1>

        <input
          type="text"
          name="name"
          placeholder="Full Name"
          onChange={handleChange}
          className="w-full p-3 rounded bg-slate-800 text-white mb-4"
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          onChange={handleChange}
          className="w-full p-3 rounded bg-slate-800 text-white mb-4"
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          onChange={handleChange}
          className="w-full p-3 rounded bg-slate-800 text-white mb-4"
          required
        />

        <select
          name="role"
          value={form.role}
          onChange={handleChange}
          className="w-full p-3 rounded bg-slate-800 text-white mb-4"
        >
          <option value="producer">Producer</option>
          <option value="consumer">Consumer</option>
          <option value="admin">Admin</option>
        </select>

        <select
          name="houseId"
          value={form.houseId}
          onChange={handleChange}
          className="w-full p-3 rounded bg-slate-800 text-white mb-6"
        >
          <option value="A">House A</option>
          <option value="B">House B</option>
        </select>

        <button
          className="w-full bg-green-500 hover:bg-green-600 p-3 rounded font-bold"
        >
          Register
        </button>

        <p className="text-center mt-5 text-gray-400">
          Already have an account?{" "}
          <Link to="/" className="text-green-400">
            Login
          </Link>
        </p>

      </form>

    </div>
  );
}

export default Register;