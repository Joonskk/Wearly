"use client"

import { useState } from "react";
import { signOut } from "next-auth/react";

const Delete = () => {

    const AGREEMENT_TEXT = "I agree to delete my account.";
    const [inputValue, setInputValue] = useState("");

    const isMatch = inputValue === AGREEMENT_TEXT;

    const handleDelete = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!isMatch) return;

        try {
            const res = await fetch("/api/user/delete", {
                method: "DELETE",
            })

            if(res.ok){
                alert("Your account has been deleted.");
                // 필요 시 로그아웃 후 리다이렉트
                signOut({ callbackUrl: "/" });
            } else {
                const data = await res.json();
                alert("Delete failed: " + data.error);
            }

        } catch(err) {
            console.error(err);
            alert("Something went wrong while deleting your account.");
        }
    }

    return (
        <div className="p-4">
            <div className="font-bold text-[20px] mb-[10px]">Delete account</div>
            <div className="text-gray-700 text-[15px] mb-[70px]">Please read the following before you delete your account.</div>

            <div className="text-gray-800 text-[15px] mb-[15px]">Deleting your account removes all of your data.</div>
            <div className="grid grid-cols-[150px_1fr] mb-6 border-t border-b border-gray-200">
                <div className="p-3 text-gray-600 text-[15px] text-left font-medium border-b border-r border-gray-200">Profile</div>
                <div className="p-3 text-gray-600 text-[15px] text-left border-b border-gray-200">Your email, name and all other profile data</div>
                <div className="p-3 text-gray-600 text-[15px] text-left font-medium border-r border-gray-200">Activity</div>
                <div className="p-3 text-gray-600 text-[15px] text-left">All of your posts, comments and likes</div>
            </div>


            <form onSubmit={handleDelete} className="mt-[100px] flex flex-col">
                <div className="text-gray-800 text-[15px]">Type this sentence to confirm:</div>
                <div className="text-[15px] text-red-600 mb-[15px]">&quot;I agree to delete my account.&quot;</div>
                <input
                    onChange={(e) => setInputValue(e.target.value)}
                    className="w-[250px] h-[30px] p-[5px] text-[15px] text-red-600 border border-red-600 rounded-md focus:outline-none" 
                />
                <button
                type="submit"
                disabled={!isMatch}
                className={`w-[60px] mt-[30px] px-[5px] py-[3px] font-bold text-[15px] rounded-md border-2
                    ${isMatch ? "bg-red-600 text-white border-red-600 hover:bg-red-400 cursor-pointer" : "bg-white text-red-400 border-red-400"}
                `}
                >
                    Delete
                </button>
            </form>
        </div>
    )
}

export default Delete;