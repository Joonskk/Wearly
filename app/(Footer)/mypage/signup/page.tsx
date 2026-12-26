"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useUser } from "@/app/context/UserContext";

const SignUp = () => {
  const { setUserData, refetchUserData } = useUser();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", height: "", weight: "", sex: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("height", form.height);
      formData.append("weight", form.weight);
      formData.append("sex", form.sex);

      const res = await fetch("/api/post/edit-profile", {
        method: "POST",
        body: formData,
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        console.error("Non-JSON response received:", text);
        alert("Unexpected response from the server.");
        return;
      }

      if (res.ok) {
        if (data.user) {
          setUserData(data.user);
        } else {
          await refetchUserData();
        }

        router.replace("/mypage");
      } else {
        alert(data.error || "Something went wrong while signing up.");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-20">
      <h4>Tell us about you</h4>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column" }}>
        <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
        <input name="height" placeholder="Height (cm)" value={form.height} onChange={handleChange} required />
        <input name="weight" placeholder="Weight (kg)" value={form.weight} onChange={handleChange} required />
        <div className="sex">
          <input
            type="radio"
            name="sex"
            value="male"
            checked={form.sex === "male"}
            onChange={handleChange}
          />
          Male
          <input
            type="radio"
            name="sex"
            value="female"
            checked={form.sex === "female"}
            onChange={handleChange}
          />
          Female
        </div>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Submitting..." : "Submit"}
        </button>
      </form>
    </div>
  );
};

export default SignUp;
