import { Link, useLocation } from "@tanstack/react-router";
import { Menu, Users, X } from "lucide-react";
import { useState } from "react";

type AppLayoutProps = {
	children: React.ReactNode;
};

export default function AppLayout({ children }: AppLayoutProps) {
	const [menuOpen, setMenuOpen] = useState(false);
	const location = useLocation();

	const isPatientsPage = location.pathname.startsWith("/patients");

	return (
		<div className="min-h-screen bg-[#f8fafc] md:flex">
			{/* Desktop sidebar */}
			<aside className="hidden min-h-screen w-64 shrink-0 bg-[#111827] p-6 text-white md:block">
				<h1 className="text-xl font-bold leading-snug">
					Clinical Meal
					<br />
					Planner
				</h1>

				<div className="mt-5 text-xs text-gray-400">
					Fake data · Milestone 1
				</div>

				<nav className="mt-10">
					<Link
						to="/patients"
						className={`flex items-center gap-3 rounded-lg px-4 py-3 ${
							isPatientsPage
								? "bg-[#374151] text-white"
								: "text-gray-300 hover:bg-[#1f2937]"
						}`}
					>
						<Users size={18} />
						Patients
					</Link>
				</nav>
			</aside>

			{/* Mobile header */}
			<header className="bg-[#111827] p-4 text-white md:hidden">
				<div className="flex items-center justify-between">
					<span className="font-bold">Clinical Meal Planner</span>

					<button
						type="button"
						aria-label={menuOpen ? "Close menu" : "Open menu"}
						aria-expanded={menuOpen}
						onClick={() => setMenuOpen(!menuOpen)}
					>
						{menuOpen ? <X size={24} /> : <Menu size={24} />}
					</button>
				</div>

				{menuOpen && (
					<nav className="mt-4 border-t border-gray-600 pt-4">
						<Link
							to="/patients"
							onClick={() => setMenuOpen(false)}
							className="flex items-center gap-3 rounded-lg p-3 hover:bg-gray-700"
						>
							<Users size={18} />
							Patients
						</Link>
					</nav>
				)}
			</header>

			{/* Main content */}
			<div className="min-w-0 flex-1">
				<main className="mx-auto max-w-7xl p-4 md:p-8">{children}</main>
			</div>
		</div>
	);
}
