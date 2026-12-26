import TabNav from "@/app/components/TabNav"

const BookmarkNavbar = () => (
    <TabNav tabs={[
        { href: "/bookmarkTab/bookmark", label: "Saved" },
        { href: "/bookmarkTab/likes", label: "Liked" },
    ]} />
)

export default BookmarkNavbar
