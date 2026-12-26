import { Bell, Trash2, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const SettingsNav = () => {
    const pathname = usePathname();
    const lastSegment = pathname.split("/").pop();

    return (
        <div>
            <div className="font-bold text-[20px] my-[20px] px-[25px]">Settings</div>
            <div className="mx-[10px]">
                <div className="text-gray-500 text-[13px] px-[15px]">Account</div>
                <Link href={'/mypage/settings/accounts/edit'} className={`${lastSegment === "edit" ? "bg-gray-100 hover:bg-gray-200" : "bg-white hover:bg-gray-100"} flex items-center gap-2 p-3 text-[15px] cursor-pointer rounded-xl active:text-gray-500`}>
                    <UserRound size={18} className="flex-shrink-0" />
                    <span>Edit profile</span>
                </Link>
                <Link href={'/mypage/settings/accounts/delete'} className={`${lastSegment === "delete" ? "bg-gray-100 hover:bg-gray-200" : "bg-white hover:bg-gray-100"} flex items-center gap-2 p-3 text-[15px] cursor-pointer rounded-xl active:text-gray-500`}>
                    <Trash2 size={18} className="flex-shrink-0" />
                    <span>Delete account</span>
                </Link>
                <div className="flex items-center gap-2 p-3 text-[15px] cursor-pointer bg-white hover:bg-gray-100 rounded-xl active:text-gray-500">
                    <Bell size={18} className="flex-shrink-0" />
                    <span>Notifications</span>
                </div>
            </div>
        </div>
    )
}

export default SettingsNav;