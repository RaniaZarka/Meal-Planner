interface AppLogoProps {
	className?: string;
}

// Green two-leaf logo with the app name next to it
export function AppLogo({ className = "" }: AppLogoProps) {
	return (
		<span className={`flex items-center gap-3 ${className}`}>
			<svg
				viewBox="0 0 32 32"
				className="size-10 shrink-0"
				aria-hidden="true"
				role="presentation"
			>
				{/* Left leaf */}
				<path d="M16 29C8 27 3 19 5 6c8 2 12.5 10 11 23Z" fill="#3a9d4f" />
				{/* Right leaf */}
				<path d="M16 29c8-2 13-10 11-23-8 2-12.5 10-11 23Z" fill="#1f7a3a" />
				{/* Leaf veins */}
				<path
					d="M16 28C14 20 11 14 7.5 9M16 28c2-8 5-14 8.5-19"
					stroke="#fff"
					strokeWidth="1.2"
					strokeLinecap="round"
					fill="none"
					opacity="0.8"
				/>
			</svg>

			<span className="text-3xl font-bold tracking-tight text-foreground">
				Clinical Meal Planner
			</span>
		</span>
	);
}
