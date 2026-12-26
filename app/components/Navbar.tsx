import TabNav from "@/app/components/TabNav"

const Navbar = () => (
    <TabNav tabs={[
        { href: "/home/recommend", label: "For You" },
        { href: "/home/ranking", label: "Top Styles" },
        { href: "/home/following", label: "Following" },
    ]} />
)

export default Navbar
