import type { ReactNode } from "react";

type AppLayoutProps = {
	children: ReactNode;
};

export default function AppLayout({ children }: AppLayoutProps) {
	return (
		<div className="min-h-screen bg-[#f8fafc]">
			<main className="mx-auto w-full max-w-7xl p-4 md:p-8">{children}</main>
		</div>
	);
}
